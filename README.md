# Scalable Multi-Account WhatsApp OTP Bot

A scalable WhatsApp bot application using whatsapp-web.js with multi-account support and OTP delivery system.

## Features

- **Multi-Account WhatsApp Login Support**
  - Web interface shows QR code for each WhatsApp login
  - Each account/session is stored and managed persistently
  - Add or delete WhatsApp accounts from the UI

- **OTP Delivery System**
  - Internal applications can send OTPs through API endpoints
  - Dynamic routing based on current queue/load per instance
  - Round-robin fallback if one instance fails
  - API key authentication for external/internal systems

- **Admin Dashboard**
  - Login-protected Admin Panel
  - Add/remove WhatsApp accounts
  - Monitor all WhatsApp instances (connection status, message count)
  - View OTP sending logs
  - Real-time charts for monitoring

- **Logout Behavior**
  - Automatically notify a pre-configured admin number
  - Use another active WhatsApp instance to send logout alerts

## Tech Stack

- **Backend**: Node.js, Express, whatsapp-web.js
- **Database**: SQLite
- **Queue Management**: Bull.js
- **Frontend**: NuxtJS with Tailwind CSS
- **Authentication**: JWT for admin login, API keys for external systems

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Chrome or Chromium browser (for WhatsApp Web)

## Installation

1. Clone the repository

```bash
git clone <repository-url>
cd wa-bot2
```

2. Install dependencies

```bash
npm install
```

3. Configure environment variables

```bash
cp .env.example .env
# Edit .env file with your configuration
```

4. Initialize the database (optional)

```bash
node init-db.js
```

This will create an admin user with the following credentials:
- Username: admin
- Password: admin123

5. Start the server

```bash
# Start both backend and frontend
./start.sh

# Or start them separately
# Backend
npm run dev
# Frontend (in another terminal)
cd frontend && npm run dev
```

6. Access the web interface

Open your browser and navigate to `http://localhost:3001`

## First-time Setup

When you access the application for the first time, you'll be prompted to create an admin account. Follow the setup wizard to:

1. Create your admin username and password
2. Set up your first API key
3. Configure notification settings

## API Usage

### Sending an OTP

```bash
curl -X POST http://localhost:3000/api/otp/send \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{"to": "+1234567890", "message": "Your OTP code is 123456"}'
```

### Checking Message Status

```bash
curl -X GET http://localhost:3000/api/otp/status/:messageId \
  -H "X-API-Key: your-api-key"
```

## Development

### Backend

```bash
npm run dev
```

### Frontend

```bash
cd frontend
npm run dev
```

## License

MIT