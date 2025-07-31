const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const fs = require('fs');
const path = require('path');
const db = require('../models');

class WhatsAppManager {
  constructor(io) {
    this.clients = {};
    this.io = io;
    this.sessionDir = path.join(__dirname, '../sessions');
    
    // Ensure session directory exists
    if (!fs.existsSync(this.sessionDir)) {
      fs.mkdirSync(this.sessionDir, { recursive: true });
    }
    
    // Initialize existing accounts
    this.initializeExistingAccounts();
  }

  async initializeExistingAccounts() {
    try {
      const accounts = await db.WhatsAppAccount.findAll({
        where: { isActive: true }
      });
      
      for (const account of accounts) {
        await this.initializeClient(account.id);
      }
      
      console.log(`Initialized ${accounts.length} WhatsApp accounts`);
    } catch (error) {
      console.error('Error initializing existing accounts:', error);
    }
  }

  async initializeClient(accountId) {
    try {
      // Check if client already exists
      if (this.clients[accountId]) {
        console.log(`Client ${accountId} already initialized`);
        return;
      }
      
      const account = await db.WhatsAppAccount.findByPk(accountId);
      if (!account) {
        throw new Error(`Account ${accountId} not found`);
      }
      
      // Update account status
      await account.update({ status: 'connecting' });
      
      // Create new client
      console.log(`Initializing client for account ${accountId} with session path: ${this.sessionDir}`);
      const puppeteerOptions = {
        headless: 'new',
        args: [
          '--no-sandbox', 
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      };
      
      console.log('Puppeteer options:', JSON.stringify(puppeteerOptions));
      
      const client = new Client({
        authStrategy: new LocalAuth({
          clientId: accountId,
          dataPath: this.sessionDir
        }),
        puppeteer: puppeteerOptions
      });
      
      // Set up event handlers
      client.on('qr', async (qr) => {
        console.log(`QR code received for account ${accountId}`);
        
        try {
          // Generate QR code as data URL
          const qrDataURL = await qrcode.toDataURL(qr);
          
          console.log(`QR code generated for account ${accountId}, emitting to clients`);
          
          // Emit QR code to connected clients
          this.io.emit(`qr-${accountId}`, qrDataURL);
          console.log(`QR code emitted for account ${accountId}`);
        } catch (error) {
          console.error(`Error generating QR code for account ${accountId}:`, error);
        }
      });
      
      client.on('ready', async () => {
        console.log(`Client ${accountId} is ready`);
        
        // Get client info
        const info = client.info;
        
        // Update account in database
        await account.update({
          status: 'connected',
          phoneNumber: info.wid.user,
          lastSeen: new Date()
        });
        
        // Emit ready event
        this.io.emit(`status-${accountId}`, { status: 'connected' });
      });
      
      client.on('authenticated', () => {
        console.log(`Client ${accountId} authenticated`);
      });
      
      client.on('auth_failure', async (msg) => {
        console.error(`Authentication failure for ${accountId}:`, msg);
        
        // Update account status
        await account.update({
          status: 'disconnected'
        });
        
        // Emit auth failure event
        this.io.emit(`status-${accountId}`, { 
          status: 'disconnected', 
          error: 'Authentication failed' 
        });
        
        // Notify admin about logout
        await this.notifyAdminAboutLogout(accountId);
      });
      
      client.on('disconnected', async (reason) => {
        console.log(`Client ${accountId} disconnected:`, reason);
        
        // Update account status
        await account.update({
          status: 'disconnected'
        });
        
        // Emit disconnected event
        this.io.emit(`status-${accountId}`, { 
          status: 'disconnected', 
          reason 
        });
        
        // Delete client
        delete this.clients[accountId];
        
        // Notify admin about logout
        await this.notifyAdminAboutLogout(accountId);
      });
      
      // Initialize client
      console.log(`Starting client initialization for account ${accountId}`);
      try {
        await client.initialize();
        console.log(`Client initialization completed successfully for account ${accountId}`);
        
        // Store client
        this.clients[accountId] = client;
        
        return client;
      } catch (error) {
        console.error(`Error during client initialization for account ${accountId}:`, error);
        throw error;
      }
    } catch (error) {
      console.error(`Error initializing client ${accountId}:`, error);
      
      // Update account status
      const account = await db.WhatsAppAccount.findByPk(accountId);
      if (account) {
        await account.update({ status: 'disconnected' });
      }
      
      // Emit error event
      this.io.emit(`status-${accountId}`, { 
        status: 'disconnected', 
        error: error.message 
      });
      
      throw error;
    }
  }

  async generateQR(accountId, socketId) {
    console.log(`generateQR called for account ${accountId} from socket ${socketId}`);
    try {
      // Check if account exists
      let account = await db.WhatsAppAccount.findByPk(accountId);
      console.log(`Account lookup result for ${accountId}:`, account ? 'Found' : 'Not found');
      
      // If account doesn't exist, create it
      if (!account) {
        console.log(`Creating new account for ${accountId}`);
        account = await db.WhatsAppAccount.create({
          id: accountId,
          name: `Account ${accountId.substring(0, 8)}`,
          status: 'disconnected'
        });
        console.log(`New account created for ${accountId}`);
      }
      
      // Initialize client if not already initialized
      if (!this.clients[accountId]) {
        console.log(`No existing client for ${accountId}, initializing new client`);
        await this.initializeClient(accountId);
      } else {
        console.log(`Client already exists for ${accountId}, status: ${account.status}`);
        // If client exists but is connected, logout first
        if (account.status === 'connected') {
          console.log(`Logging out connected client for ${accountId}`);
          await this.logoutClient(accountId);
          // Reinitialize client
          console.log(`Reinitializing client for ${accountId}`);
          await this.initializeClient(accountId);
        }
      }
      
      // Emit current status to requesting socket
      console.log(`Emitting current status (${account.status}) for ${accountId} to socket ${socketId}`);
      this.io.to(socketId).emit(`status-${accountId}`, { status: account.status });
      console.log(`Status emitted for ${accountId}`);
      
    } catch (error) {
      console.error(`Error generating QR for ${accountId}:`, error);
      console.log(`Emitting error status for ${accountId} to socket ${socketId}`);
      this.io.to(socketId).emit(`status-${accountId}`, { 
        status: 'error', 
        error: error.message 
      });
      console.log(`Error status emitted for ${accountId}`);
    }
  }

  async sendMessage(accountId, to, message, retryCount = 0) {
    const maxRetries = 2;
    
    try {
      console.log(`[DEBUG] Starting sendMessage for account ${accountId}, to: ${to}, retry: ${retryCount}`);
      
      // Check if client exists and is ready
      if (!this.clients[accountId]) {
        throw new Error(`Client ${accountId} not initialized`);
      }
      
      const client = this.clients[accountId];
      console.log(`[DEBUG] Client found for account ${accountId}`);
      
      // Verify client state before sending
      console.log(`[DEBUG] Getting client state for account ${accountId}`);
      const state = await client.getState();
      console.log(`[DEBUG] Client state for account ${accountId}: ${state}`);
      if (state !== 'CONNECTED') {
        console.log(`Client ${accountId} state is ${state}, reinitializing...`);
        await this.reinitializeClient(accountId);
        
        // Wait for client to be ready after reinitialization
        await this.waitForClientReady(accountId, 30000); // 30 second timeout
        
        // Retry sending after reinitialization
        if (retryCount < maxRetries) {
          console.log(`Retrying message send after reinitialization (attempt ${retryCount + 1})`);
          return await this.sendMessage(accountId, to, message, retryCount + 1);
        } else {
          throw new Error(`Client ${accountId} not ready after ${maxRetries} retries, state: ${state}`);
        }
      }
      
      // Format phone number (ensure it has country code)
      let formattedNumber = to;
      if (!formattedNumber.includes('@c.us')) {
        formattedNumber = `${formattedNumber}@c.us`;
      }
      
      // Send message with retry logic for evaluation errors
      console.log(`[DEBUG] Attempting to send message from ${accountId} to ${formattedNumber}`);
      let response;
      try {
        response = await client.sendMessage(formattedNumber, message);
        console.log(`[DEBUG] Message sent successfully from ${accountId} to ${formattedNumber}`);
      } catch (sendError) {
        console.log(`[DEBUG] Send error for ${accountId}:`, sendError.message);
        // Handle "Evaluation failed" errors by reinitializing client
        if (sendError.message && sendError.message.includes('Evaluation failed')) {
          console.log(`Evaluation failed error for ${accountId}, reinitializing client...`);
          await this.reinitializeClient(accountId);
          
          // Wait for client to be ready after reinitialization
          await this.waitForClientReady(accountId, 30000);
          
          // Retry sending after reinitialization
          if (retryCount < maxRetries) {
            console.log(`Retrying message send after evaluation error (attempt ${retryCount + 1})`);
            return await this.sendMessage(accountId, to, message, retryCount + 1);
          } else {
            throw new Error(`Client ${accountId} evaluation failed after ${maxRetries} retries`);
          }
        }
        throw sendError;
      }
      
      // Update account stats
      const account = await db.WhatsAppAccount.findByPk(accountId);
      if (account) {
        await account.update({
          messageCount: account.messageCount + 1,
          lastMessage: new Date(),
          lastSeen: new Date()
        });
      }
      
      return response;
    } catch (error) {
      console.error(`Error sending message from ${accountId}:`, error);
      throw error;
    }
  }

  async logoutClient(accountId) {
    try {
      // Check if client exists
      if (!this.clients[accountId]) {
        console.log(`Client ${accountId} not initialized, nothing to logout`);
        return;
      }
      
      const client = this.clients[accountId];
      
      // Logout client
      await client.logout();
      
      // Update account status
      const account = await db.WhatsAppAccount.findByPk(accountId);
      if (account) {
        await account.update({ status: 'disconnected' });
      }
      
      // Delete client
      delete this.clients[accountId];
      
      console.log(`Client ${accountId} logged out successfully`);
    } catch (error) {
      console.error(`Error logging out client ${accountId}:`, error);
      throw error;
    }
  }

  async deleteAccount(accountId) {
    try {
      // Logout client if it exists
      if (this.clients[accountId]) {
        await this.logoutClient(accountId);
      }
      
      // Delete session data
      const sessionPath = path.join(this.sessionDir, accountId);
      if (fs.existsSync(sessionPath)) {
        fs.rmdirSync(sessionPath, { recursive: true });
      }
      
      // Delete account from database
      await db.WhatsAppAccount.destroy({
        where: { id: accountId }
      });
      
      console.log(`Account ${accountId} deleted successfully`);
    } catch (error) {
      console.error(`Error deleting account ${accountId}:`, error);
      throw error;
    }
  }

  async getClientStatus(accountId) {
    try {
      // Check if account exists
      const account = await db.WhatsAppAccount.findByPk(accountId);
      if (!account) {
        throw new Error(`Account ${accountId} not found`);
      }
      
      // Check if client exists
      const isInitialized = !!this.clients[accountId];
      
      return {
        id: account.id,
        name: account.name,
        phoneNumber: account.phoneNumber,
        status: account.status,
        lastSeen: account.lastSeen,
        messageCount: account.messageCount,
        lastMessage: account.lastMessage,
        isInitialized
      };
    } catch (error) {
      console.error(`Error getting client status for ${accountId}:`, error);
      throw error;
    }
  }

  async getAllClientStatus() {
    try {
      const accounts = await db.WhatsAppAccount.findAll();
      
      return accounts.map(account => ({
        id: account.id,
        name: account.name,
        phoneNumber: account.phoneNumber,
        status: account.status,
        lastSeen: account.lastSeen,
        messageCount: account.messageCount,
        lastMessage: account.lastMessage,
        isInitialized: !!this.clients[account.id]
      }));
    } catch (error) {
      console.error('Error getting all client status:', error);
      throw error;
    }
  }

  async notifyAdminAboutLogout(loggedOutAccountId) {
    try {
      // Get admin notification number from settings
      const adminNumber = process.env.ADMIN_NOTIFICATION_NUMBER;
      if (!adminNumber) {
        console.log('No admin notification number configured');
        return;
      }
      
      // Get account info
      const account = await db.WhatsAppAccount.findByPk(loggedOutAccountId);
      if (!account) {
        console.log(`Account ${loggedOutAccountId} not found for notification`);
        return;
      }
      
      // Find another active account to send notification
      const activeAccounts = await db.WhatsAppAccount.findAll({
        where: {
          status: 'connected',
          id: { [db.Sequelize.Op.ne]: loggedOutAccountId }
        }
      });
      
      if (activeAccounts.length === 0) {
        console.log('No active accounts available to send logout notification');
        return;
      }
      
      // Use the first active account to send notification
      const notifierAccountId = activeAccounts[0].id;
      
      // Prepare notification message
      const message = `⚠️ ALERT: WhatsApp account ${account.name} (${account.phoneNumber || 'Unknown'}) has been logged out or disconnected.`;
      
      // Send notification
      await this.sendMessage(notifierAccountId, adminNumber, message);
      
      console.log(`Sent logout notification for account ${loggedOutAccountId} to admin`);
    } catch (error) {
      console.error('Error sending admin notification about logout:', error);
    }
  }

  async reinitializeClient(accountId) {
    try {
      console.log(`Reinitializing client ${accountId}...`);
      
      // Close existing client if it exists
      if (this.clients[accountId]) {
        try {
          await this.clients[accountId].destroy();
        } catch (error) {
          console.error(`Error destroying client ${accountId}:`, error);
        }
        delete this.clients[accountId];
      }
      
      // Update account status to connecting
      const account = await db.WhatsAppAccount.findByPk(accountId);
      if (account) {
        await account.update({ status: 'connecting' });
      }
      
      // Reinitialize the client
      await this.initializeClient(accountId);
      
      console.log(`Client ${accountId} reinitialized`);
    } catch (error) {
      console.error(`Error reinitializing client ${accountId}:`, error);
      throw error;
    }
  }

  async waitForClientReady(accountId, timeout = 30000) {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      try {
        if (this.clients[accountId]) {
          const state = await this.clients[accountId].getState();
          if (state === 'CONNECTED') {
            console.log(`Client ${accountId} is ready`);
            return true;
          }
        }
      } catch (error) {
        // Ignore errors during state check
      }
      
      // Wait 1 second before checking again
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    throw new Error(`Client ${accountId} not ready within ${timeout}ms timeout`);
  }

  async closeAllClients() {
    try {
      const clientIds = Object.keys(this.clients);
      
      for (const clientId of clientIds) {
        try {
          // Just close the client without logging out
          const client = this.clients[clientId];
          if (client && client.pupBrowser) {
            await client.pupBrowser.close();
          }
          
          delete this.clients[clientId];
        } catch (err) {
          console.error(`Error closing client ${clientId}:`, err);
        }
      }
      
      console.log('All WhatsApp clients closed');
    } catch (error) {
      console.error('Error closing all clients:', error);
    }
  }
}

module.exports = WhatsAppManager;