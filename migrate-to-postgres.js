const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');

// SQLite connection
const sqliteSequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'),
  logging: false
});

// PostgreSQL connection
const postgresSequelize = new Sequelize({
  dialect: 'postgres',
  host: process.env.DB_HOST || 'postgres',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'wa_bot_db',
  username: process.env.DB_USER || 'wa_bot_user',
  password: process.env.DB_PASSWORD || 'wa_bot_password',
  logging: false
});

// Import models for SQLite
const sqliteModels = {};
fs.readdirSync(path.join(__dirname, 'models'))
  .filter(file => {
    return (file.indexOf('.') !== 0) && (file !== 'index.js') && (file.slice(-3) === '.js');
  })
  .forEach(file => {
    const model = require(path.join(__dirname, 'models', file))(sqliteSequelize, Sequelize.DataTypes);
    sqliteModels[model.name] = model;
  });

// Import models for PostgreSQL
const postgresModels = {};
fs.readdirSync(path.join(__dirname, 'models'))
  .filter(file => {
    return (file.indexOf('.') !== 0) && (file !== 'index.js') && (file.slice(-3) === '.js');
  })
  .forEach(file => {
    const model = require(path.join(__dirname, 'models', file))(postgresSequelize, Sequelize.DataTypes);
    postgresModels[model.name] = model;
  });

// Associate models
Object.keys(sqliteModels).forEach(modelName => {
  if (sqliteModels[modelName].associate) {
    sqliteModels[modelName].associate(sqliteModels);
  }
});

Object.keys(postgresModels).forEach(modelName => {
  if (postgresModels[modelName].associate) {
    postgresModels[modelName].associate(postgresModels);
  }
});

async function migrateData() {
  try {
    console.log('Starting migration from SQLite to PostgreSQL...');
    
    // Test SQLite connection
    await sqliteSequelize.authenticate();
    console.log('✓ SQLite connection established');
    
    // Test PostgreSQL connection
    await postgresSequelize.authenticate();
    console.log('✓ PostgreSQL connection established');
    
    // Sync PostgreSQL models (create tables)
    await postgresSequelize.sync({ force: true });
    console.log('✓ PostgreSQL tables created');
    
    // Migrate data for each model in dependency order
    // Users must be migrated before ApiKeys due to foreign key constraint
    const migrationOrder = ['User', 'WhatsApp', 'OtpMessage', 'ApiKey'];
    const modelNames = migrationOrder.filter(name => sqliteModels[name]);
    
    for (const modelName of modelNames) {
      console.log(`Migrating ${modelName}...`);
      
      const sqliteData = await sqliteModels[modelName].findAll({
        raw: true
      });
      
      if (sqliteData.length > 0) {
        await postgresModels[modelName].bulkCreate(sqliteData, {
          ignoreDuplicates: true
        });
        console.log(`✓ Migrated ${sqliteData.length} records for ${modelName}`);
      } else {
        console.log(`- No data found for ${modelName}`);
      }
    }
    
    console.log('\n✅ Migration completed successfully!');
    console.log('You can now start using PostgreSQL database.');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await sqliteSequelize.close();
    await postgresSequelize.close();
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  migrateData();
}

module.exports = { migrateData };