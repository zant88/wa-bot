-- Initialize PostgreSQL database for WhatsApp Bot
-- This script will be executed when the PostgreSQL container starts

-- Create database if it doesn't exist (this is handled by POSTGRES_DB env var)
-- But we can add any additional setup here

-- Set timezone
SET timezone = 'UTC';

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE wa_bot_db TO wa_bot_user;

-- You can add any additional initialization here
-- Tables will be created automatically by Sequelize sync