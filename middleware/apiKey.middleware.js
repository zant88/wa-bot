const db = require('../models');

const apiKeyAuth = async (req, res, next) => {
  try {
    // Get API key from header
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return res.status(401).json({ 
        success: false, 
        message: 'No API key provided' 
      });
    }
    
    // Check if API key exists and is active
    const key = await db.ApiKey.findOne({
      where: {
        key: apiKey,
        isActive: true
      }
    });
    
    if (!key) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid or inactive API key' 
      });
    }
    
    // Update last used timestamp
    await key.update({ lastUsed: new Date() });
    
    // Attach API key to request
    req.apiKey = key;
    
    next();
  } catch (error) {
    console.error('API key middleware error:', error);
    
    return res.status(500).json({ 
      success: false, 
      message: 'Error validating API key' 
    });
  }
};

module.exports = {
  apiKeyAuth
};