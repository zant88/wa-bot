require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

// Database setup
const db = require('./models');

// Routes
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const apiRoutes = require('./routes/api.routes');

// Middleware
const { verifyToken } = require('./middleware/auth.middleware');
const { apiKeyAuth } = require('./middleware/apiKey.middleware');

// WhatsApp client manager
const WhatsAppManager = require('./services/whatsapp.service');

// Queue service
const QueueService = require('./services/queue.service');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Initialize services
const whatsappManager = new WhatsAppManager(io);
const queueService = new QueueService(whatsappManager);

// Attach services to app.locals
app.locals.whatsappManager = whatsappManager;
app.locals.queueService = queueService;

// Middleware - CORS configuration to allow all domains
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    // Allow all origins
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug middleware to log all requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - Headers:`, req.headers);
  next();
});

// Static files for frontend
app.use(express.static(path.join(__dirname, 'frontend/dist')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', verifyToken, adminRoutes);
app.use('/api/otp', apiKeyAuth, apiRoutes);

// Catch-all route for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/dist/index.html'));
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('New client connected');
  
  socket.on('requestQR', async (accountId) => {
    await whatsappManager.generateQR(accountId, socket.id);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Initialize database and start server
const PORT = process.env.PORT || 3000;

// Use force: true only in development to recreate tables
db.sequelize.sync().then(() => {
  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});

// Handle process termination
process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  await whatsappManager.closeAllClients();
  process.exit(0);
});