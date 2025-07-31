const express = require('express');
const db = require('../models');

const router = express.Router();

// Send OTP message
router.post('/send', async (req, res) => {
  try {
    const { to, message } = req.body;
    
    // Validate input
    if (!to || !message) {
      return res.status(400).json({
        success: false,
        message: 'Recipient number and message are required'
      });
    }
    
    // Format phone number (ensure it has country code)
    let formattedNumber = to;
    // if (!formattedNumber.startsWith('+')) {
    //   formattedNumber = `+${formattedNumber}`;
    // }
    
    // Queue message
    const result = await req.app.locals.queueService.queueMessage(
      formattedNumber,
      message,
      req.apiKey.key
    );
    
    return res.json({
      success: true,
      messageId: result.messageId,
      jobId: result.jobId
    });
  } catch (error) {
    console.error('Error sending OTP message:', error);
    return res.status(500).json({
      success: false,
      message: 'Error sending OTP message',
      error: error.message
    });
  }
});

// Check message status
router.get('/status/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;
    
    // Find message
    const message = await db.OTPMessage.findByPk(messageId, {
      include: [{
        model: db.WhatsAppAccount,
        as: 'whatsappAccount',
        attributes: ['id', 'name', 'phoneNumber']
      }]
    });
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }
    
    // Check if message belongs to the API key
    if (message.appKey !== req.apiKey.key) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to this message'
      });
    }
    
    return res.json({
      success: true,
      message: {
        id: message.id,
        recipientNumber: message.recipientNumber,
        status: message.status,
        createdAt: message.createdAt,
        updatedAt: message.updatedAt,
        errorMessage: message.errorMessage,
        whatsappAccount: message.whatsappAccount ? {
          id: message.whatsappAccount.id,
          name: message.whatsappAccount.name
        } : null
      }
    });
  } catch (error) {
    console.error(`Error checking message status ${req.params.messageId}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Error checking message status'
    });
  }
});

// Direct send message (bypass queue for testing)
router.post('/send-direct', async (req, res) => {
  try {
    const { to, message, accountId } = req.body;
    
    // Validate input
    if (!to || !message) {
      return res.status(400).json({
        success: false,
        message: 'Recipient number and message are required'
      });
    }
    
    // Format phone number (ensure it has country code)
    let formattedNumber = to;
    // if (!formattedNumber.startsWith('+')) {
    //   formattedNumber = `+${formattedNumber}`;
    // }
    
    // Get WhatsApp manager from app locals
    const whatsappManager = req.app.locals.whatsappManager;
    
    // If accountId is provided, use it; otherwise use the first available account
    let targetAccountId = accountId;
    if (!targetAccountId) {
      const availableAccounts = await db.WhatsAppAccount.findAll({
        where: { status: 'connected', isActive: true }
      });
      
      if (availableAccounts.length === 0) {
        return res.status(503).json({
          success: false,
          message: 'No available WhatsApp accounts'
        });
      }
      
      targetAccountId = availableAccounts[0].id;
    }
    
    // Send message directly
    const result = await whatsappManager.sendMessage(targetAccountId, formattedNumber, message);
    
    return res.json({
      success: true,
      message: 'Message sent directly',
      accountId: targetAccountId,
      result: {
        id: result.id || 'unknown',
        timestamp: result.timestamp || new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error sending direct message:', error);
    return res.status(500).json({
      success: false,
      message: 'Error sending direct message',
      error: error.message
    });
  }
});

// Get messages for this API key
router.get('/messages', async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    // Build query
    const query = {
      appKey: req.apiKey.key
    };
    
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
      messages: messages.map(message => ({
        id: message.id,
        recipientNumber: message.recipientNumber,
        status: message.status,
        createdAt: message.createdAt,
        updatedAt: message.updatedAt,
        errorMessage: message.errorMessage,
        whatsappAccount: message.whatsappAccount ? {
          id: message.whatsappAccount.id,
          name: message.whatsappAccount.name
        } : null
      })),
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error getting messages:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting messages'
    });
  }
});

module.exports = router;