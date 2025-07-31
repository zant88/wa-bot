require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./models');
const crypto = require('crypto');

async function initializeDatabase() {
  try {
    console.log('Initializing database...');
    
    // Sync database models
    await db.sequelize.sync({ alter: true });
    console.log('Database synced successfully');
    
    // Check if admin user already exists
    const adminCount = await db.User.count({
      where: { isAdmin: true }
    });
    
    if (adminCount > 0) {
      console.log('Admin user already exists, skipping user creation');
      return;
    }
    
    // Create admin user
    console.log('Creating admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const user = await db.User.create({
      username: 'admin',
      password: hashedPassword,
      email: 'admin@example.com',
      isAdmin: true,
      lastLogin: new Date()
    });
    
    // Create default API key
    console.log('Creating default API key...');
    const apiKey = await db.ApiKey.create({
      name: 'Default API Key',
      key: crypto.randomBytes(32).toString('hex'),
      createdBy: user.id
    });
    
    console.log('\nInitialization completed successfully!');
    console.log('\nDefault admin credentials:');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('\nDefault API Key:');
    console.log(apiKey.key);
    console.log('\nPlease change these credentials after first login!');
    
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    // Close database connection
    await db.sequelize.close();
  }
}

// Run initialization
initializeDatabase();