const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../models');
const { isAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

// Apply admin middleware to all routes
router.use(isAdmin);

// Get all WhatsApp accounts
router.get('/whatsapp-accounts', async (req, res) => {
  try {
    const accounts = await req.app.locals.whatsappManager.getAllClientStatus();
    
    return res.json({
      success: true,
      accounts
    });
  } catch (error) {
    console.error('Error getting WhatsApp accounts:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting WhatsApp accounts'
    });
  }
});

// Create new WhatsApp account
router.post('/whatsapp-accounts', async (req, res) => {
  try {
    const { name } = req.body;
    
    // Validate input
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Account name is required'
      });
    }
    
    // Generate account ID
    const accountId = uuidv4();
    
    // Create account
    const account = await db.WhatsAppAccount.create({
      id: accountId,
      name,
      status: 'disconnected'
    });
    
    return res.json({
      success: true,
      account: {
        id: account.id,
        name: account.name,
        status: account.status
      }
    });
  } catch (error) {
    console.error('Error creating WhatsApp account:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating WhatsApp account'
    });
  }
});

// Delete WhatsApp account
router.delete('/whatsapp-accounts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Delete account
    await req.app.locals.whatsappManager.deleteAccount(id);
    
    return res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error(`Error deleting WhatsApp account ${req.params.id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Error deleting WhatsApp account'
    });
  }
});

// Logout WhatsApp account
router.post('/whatsapp-accounts/:id/logout', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Logout account
    await req.app.locals.whatsappManager.logoutClient(id);
    
    return res.json({
      success: true,
      message: 'Account logged out successfully'
    });
  } catch (error) {
    console.error(`Error logging out WhatsApp account ${req.params.id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Error logging out WhatsApp account'
    });
  }
});

// Get OTP messages
router.get('/otp-messages', async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    // Build query
    const query = {};
    if (status) {
      query.status = status;
    }
    
    // Get messages
    const { count, rows: messages } = await db.OTPMessage.findAndCountAll({
      where: query,
      include: [{
        model: db.WhatsAppAccount,
        as: 'whatsappAccount',
        attributes: ['id', 'name', 'phoneNumber']
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });
    
    return res.json({
      success: true,
      messages,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error getting OTP messages:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting OTP messages'
    });
  }
});

// Get queue stats
router.get('/queue-stats', async (req, res) => {
  try {
    const stats = await req.app.locals.queueService.getQueueStats();
    
    return res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error getting queue stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting queue stats'
    });
  }
});

// Get message stats
router.get('/message-stats', async (req, res) => {
  try {
    // Get message counts by status
    const statusCounts = await db.OTPMessage.findAll({
      attributes: [
        'status',
        [db.sequelize.fn('COUNT', db.sequelize.col('OTPMessage.id')), 'count']
      ],
      group: ['status']
    });
    
    // Get message counts by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const dailyCounts = await db.OTPMessage.findAll({
      attributes: [
        [db.sequelize.fn('DATE', db.sequelize.col('OTPMessage.createdAt')), 'date'],
        [db.sequelize.fn('COUNT', db.sequelize.col('OTPMessage.id')), 'count']
      ],
      where: {
        createdAt: {
          [db.Sequelize.Op.gte]: sevenDaysAgo
        }
      },
      group: [db.sequelize.fn('DATE', db.sequelize.col('OTPMessage.createdAt'))],
      order: [[db.sequelize.fn('DATE', db.sequelize.col('OTPMessage.createdAt')), 'ASC']]
    });
    
    // Get message counts by account
    const accountCounts = await db.OTPMessage.findAll({
      attributes: [
        'whatsappAccountId',
        [db.sequelize.fn('COUNT', db.sequelize.col('OTPMessage.id')), 'count']
      ],
      include: [{
        model: db.WhatsAppAccount,
        as: 'whatsappAccount',
        attributes: ['name', 'id']
      }],
      group: ['whatsappAccountId', 'whatsappAccount.id', 'whatsappAccount.name']
    });
    
    return res.json({
      success: true,
      stats: {
        byStatus: statusCounts.map(item => ({
          status: item.status,
          count: parseInt(item.get('count'))
        })),
        byDay: dailyCounts.map(item => ({
          date: item.get('date'),
          count: parseInt(item.get('count'))
        })),
        byAccount: accountCounts.map(item => ({
          accountId: item.whatsappAccountId,
          accountName: item.whatsappAccount?.name || 'Unknown',
          count: parseInt(item.get('count'))
        }))
      }
    });
  } catch (error) {
    console.error('Error getting message stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting message stats'
    });
  }
});

// Get API keys
router.get('/api-keys', async (req, res) => {
  try {
    const apiKeys = await db.ApiKey.findAll({
      include: [{
        model: db.User,
        as: 'creator',
        attributes: ['username']
      }]
    });
    
    return res.json({
      success: true,
      apiKeys: apiKeys.map(key => ({
        id: key.id,
        name: key.name,
        key: key.key,
        isActive: key.isActive,
        lastUsed: key.lastUsed,
        createdAt: key.createdAt,
        createdBy: key.creator?.username || 'Unknown'
      }))
    });
  } catch (error) {
    console.error('Error getting API keys:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting API keys'
    });
  }
});

// Create API key
router.post('/api-keys', async (req, res) => {
  try {
    const { name } = req.body;
    
    // Validate input
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'API key name is required'
      });
    }
    
    // Generate API key
    const key = require('crypto').randomBytes(32).toString('hex');
    
    // Create API key
    const apiKey = await db.ApiKey.create({
      name,
      key,
      createdBy: req.user.id
    });
    
    return res.json({
      success: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        key: apiKey.key,
        isActive: apiKey.isActive,
        createdAt: apiKey.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating API key:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating API key'
    });
  }
});

// Update API key
router.put('/api-keys/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, isActive } = req.body;
    
    // Find API key
    const apiKey = await db.ApiKey.findByPk(id);
    
    if (!apiKey) {
      return res.status(404).json({
        success: false,
        message: 'API key not found'
      });
    }
    
    // Update API key
    await apiKey.update({
      name: name || apiKey.name,
      isActive: isActive !== undefined ? isActive : apiKey.isActive
    });
    
    return res.json({
      success: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        key: apiKey.key,
        isActive: apiKey.isActive,
        lastUsed: apiKey.lastUsed,
        createdAt: apiKey.createdAt
      }
    });
  } catch (error) {
    console.error(`Error updating API key ${req.params.id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Error updating API key'
    });
  }
});

// Delete API key
router.delete('/api-keys/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Delete API key
    await db.ApiKey.destroy({
      where: { id }
    });
    
    return res.json({
      success: true,
      message: 'API key deleted successfully'
    });
  } catch (error) {
    console.error(`Error deleting API key ${req.params.id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Error deleting API key'
    });
  }
});

// Get settings
router.get('/settings', async (req, res) => {
  try {
    // Return current settings
    return res.json({
      success: true,
      adminNotificationNumber: process.env.ADMIN_NOTIFICATION_NUMBER || '',
      notifyOnLogout: process.env.NOTIFY_ON_LOGOUT !== 'false',
      notifyOnFailedMessages: process.env.NOTIFY_ON_FAILED_MESSAGES !== 'false',
      fallbackAccountId: process.env.FALLBACK_ACCOUNT_ID || ''
    });
  } catch (error) {
    console.error('Error getting settings:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting settings'
    });
  }
});

// Update notification settings
router.put('/settings', async (req, res) => {
  try {
    const { adminNotificationNumber, notifyOnLogout, notifyOnFailedMessages, fallbackAccountId } = req.body;
    
    // Validate input
    if (!adminNotificationNumber) {
      return res.status(400).json({
        success: false,
        message: 'Admin notification number is required'
      });
    }
    
    // Update environment variables
    process.env.ADMIN_NOTIFICATION_NUMBER = adminNotificationNumber;
    process.env.NOTIFY_ON_LOGOUT = notifyOnLogout !== false ? 'true' : 'false';
    process.env.NOTIFY_ON_FAILED_MESSAGES = notifyOnFailedMessages !== false ? 'true' : 'false';
    process.env.FALLBACK_ACCOUNT_ID = fallbackAccountId || '';
    
    // TODO: Save to persistent storage if needed
    
    return res.json({
      success: true,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    return res.status(500).json({
      success: false,
      message: 'Error updating settings'
    });
  }
});

// Get system information
router.get('/system-info', async (req, res) => {
  try {
    const startTime = process.uptime();
    const packageInfo = require('../package.json');
    
    return res.json({
      success: true,
      version: packageInfo.version,
      nodeVersion: process.version,
      whatsappWebJsVersion: packageInfo.dependencies['whatsapp-web.js'].replace('^', ''),
      queueSystem: 'Bull.js',
      uptime: Math.floor(startTime)
    });
  } catch (error) {
    console.error('Error getting system information:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting system information'
    });
  }
});

module.exports = router;