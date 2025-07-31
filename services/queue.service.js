const Bull = require('bull');
const db = require('../models');

class QueueService {
  constructor(whatsappManager) {
    this.whatsappManager = whatsappManager;
    this.redisEnabled = process.env.REDIS_URL ? true : false;
    
    if (this.redisEnabled) {
      try {
        this.messageQueue = new Bull('whatsapp-messages', {
          redis: process.env.REDIS_URL,
          limiter: {
            max: 10, // Max number of jobs processed per minute
            duration: 60000 // 1 minute
          }
        });
        this.setupQueue();
        console.log('Redis queue initialized successfully');
      } catch (error) {
        console.error('Failed to initialize Redis queue:', error);
        this.redisEnabled = false;
      }
    } else {
      console.log('Redis is disabled, using direct message processing');
    }
  }

  // Process a message directly or through the queue
  
  async processMessage(accountId, messageId) {
    try {
      // Get message from database
      const message = await db.OTPMessage.findByPk(messageId, {
        include: [{
          model: db.WhatsAppAccount,
          as: 'whatsappAccount'
        }]
      });
      
      if (!message) {
        throw new Error(`Message ${messageId} not found`);
      }
      
      // Update message status to processing
      await message.update({ status: 'pending' });
      
      // Send message
      const response = await this.whatsappManager.sendMessage(
        accountId,
        message.recipientNumber,
        message.message
      );
      
      // Update message status to sent
      await message.update({
        status: 'sent',
        messageId: response.id._serialized
      });
          
      return { success: true, messageId: response.id._serialized };
    } catch (error) {
      console.error(`Error processing message ${messageId}:`, error);
      
      // Update message status to failed
      const message = await db.OTPMessage.findByPk(messageId);
      if (message) {
        await message.update({
          status: 'failed',
          errorMessage: error.message
        });
      }
      
      // Retry with another account if available
      await this.retryWithAnotherAccount(messageId);
      
      throw error;
    }
  }

  setupQueue() {
    if (!this.redisEnabled) return;
    
    // Process jobs
    this.messageQueue.process(async (job) => {
      const { accountId, messageId } = job.data;
      
      try {
        await this.processMessage(accountId, messageId);
      } catch (error) {
        console.error(`Error processing message ${messageId}:`, error);
        throw error;
      }
    });
    
    // Handle completed jobs
    this.messageQueue.on('completed', (job, result) => {
      console.log(`Job ${job.id} completed with result:`, result);
    });
    
    // Handle failed jobs
    this.messageQueue.on('failed', (job, error) => {
      console.error(`Job ${job.id} failed with error:`, error);
    });
  }

  async queueMessage(recipientNumber, message, appKey) {
    try {
      // Select best account to send message
      const accountId = await this.selectBestAccount();
      if (!accountId) {
        throw new Error('No available WhatsApp accounts');
      }
      
      // Create message in database
      const otpMessage = await db.OTPMessage.create({
        recipientNumber,
        message,
        appKey,
        whatsappAccountId: accountId,
        status: 'pending'
      });
      
      if (this.redisEnabled) {
        // Add message to queue if Redis is enabled
        const job = await this.messageQueue.add({
          accountId,
          messageId: otpMessage.id
        }, {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000 // 5 seconds
          }
        });
        
        return {
          success: true,
          messageId: otpMessage.id,
          jobId: job.id
        };
      } else {
        // Process message asynchronously if Redis is disabled (non-blocking) - restart trigger
        setImmediate(async () => {
          try {
            await this.processMessage(accountId, otpMessage.id);
          } catch (error) {
            console.error(`Error processing message ${otpMessage.id} directly:`, error);
          }
        });
        
        return {
          success: true,
          messageId: otpMessage.id,
          jobId: otpMessage.id // Use messageId as jobId when Redis is disabled
        };
      }
    } catch (error) {
      console.error('Error queueing message:', error);
      throw error;
    }
  }

  async selectBestAccount() {
    try {
      // Get all active accounts
      const accounts = await db.WhatsAppAccount.findAll({
        where: {
          status: 'connected',
          isActive: true
        }
      });
      
      if (accounts.length === 0) {
        return null;
      }
      
      // Get pending message count for each account
      const pendingCounts = await db.OTPMessage.findAll({
        attributes: [
          'whatsappAccountId',
          [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count']
        ],
        where: {
          status: 'pending'
        },
        group: ['whatsappAccountId']
      });
      
      // Create a map of account ID to pending count
      const pendingCountMap = {};
      pendingCounts.forEach(count => {
        pendingCountMap[count.whatsappAccountId] = parseInt(count.get('count'));
      });
      
      // Sort accounts by pending count (ascending)
      accounts.sort((a, b) => {
        const countA = pendingCountMap[a.id] || 0;
        const countB = pendingCountMap[b.id] || 0;
        return countA - countB;
      });
      
      // Return the account with the lowest pending count
      return accounts[0].id;
    } catch (error) {
      console.error('Error selecting best account:', error);
      throw error;
    }
  }

  async retryWithAnotherAccount(messageId) {
    try {
      // Get message
      const message = await db.OTPMessage.findByPk(messageId);
      if (!message) {
        throw new Error(`Message ${messageId} not found`);
      }
      
      // Get failed account ID
      const failedAccountId = message.whatsappAccountId;
      
      // Select another account
      const accounts = await db.WhatsAppAccount.findAll({
        where: {
          status: 'connected',
          isActive: true,
          id: { [db.Sequelize.Op.ne]: failedAccountId }
        }
      });
      
      if (accounts.length === 0) {
        console.log(`No alternative accounts available for retry of message ${messageId}`);
        return false;
      }
      
      // Use the first available account
      const newAccountId = accounts[0].id;
      
      // Update message with new account
      await message.update({
        whatsappAccountId: newAccountId,
        status: 'pending',
        errorMessage: `Retrying with account ${newAccountId} after failure with ${failedAccountId}`
      });
      
      if (this.redisEnabled) {
        // Add message to queue with new account if Redis is enabled
        await this.messageQueue.add({
          accountId: newAccountId,
          messageId: message.id
        }, {
          attempts: 2,
          backoff: {
            type: 'exponential',
            delay: 5000 // 5 seconds
          }
        });
      } else {
        // Process message directly if Redis is disabled
        try {
          await this.processMessage(newAccountId, message.id);
        } catch (error) {
          console.error(`Error processing retried message ${message.id} directly:`, error);
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error(`Error retrying message ${messageId} with another account:`, error);
      return false;
    }
  }

  async getQueueStats() {
    try {
      if (!this.redisEnabled) {
        // Return empty stats if Redis is disabled
        return {
          waiting: 0,
          active: 0,
          completed: 0,
          failed: 0,
          total: 0,
          redisDisabled: true
        };
      }
      
      const [waiting, active, completed, failed] = await Promise.all([
        this.messageQueue.getWaitingCount(),
        this.messageQueue.getActiveCount(),
        this.messageQueue.getCompletedCount(),
        this.messageQueue.getFailedCount()
      ]);
      
      return {
        waiting,
        active,
        completed,
        failed,
        total: waiting + active + completed + failed,
        redisDisabled: false
      };
    } catch (error) {
      console.error('Error getting queue stats:', error);
      throw error;
    }
  }

  async clearQueue() {
    try {
      if (!this.redisEnabled) {
        console.log('Redis is disabled, no queue to clear');
        return;
      }
      
      await this.messageQueue.empty();
      console.log('Message queue cleared');
    } catch (error) {
      console.error('Error clearing queue:', error);
      throw error;
    }
  }
}

module.exports = QueueService;