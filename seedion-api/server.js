const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const uploadRoutes = require('./routes/uploadRoutes');
const { 
  validateRequest, 
  sanitizeRequestBody, 
  logRequest, 
  handleValidationError 
} = require('./middleware/validation');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());

app.use(logRequest);

app.use(validateRequest);

app.use(express.json({ 
  limit: process.env.MAX_REQUEST_SIZE || '1mb',
  strict: true
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: process.env.MAX_REQUEST_SIZE || '1mb' 
}));

app.use(sanitizeRequestBody);

app.use(handleValidationError);

// Routes
app.use('/api', uploadRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.use((error, req, res, next) => {
  console.error('Server Error:', error.message);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: error.message
  });
});

// MongoDB connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/xml_uploader_db';
    const isAtlas = mongoURI.includes('mongodb+srv://');
    const dbType = isAtlas ? 'MongoDB Atlas' : 'Local MongoDB';
    
    console.log(`Connecting to ${dbType}...`);
    await mongoose.connect(mongoURI);
    console.log(`${dbType} connected successfully`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Start server
const startServer = async () => {
  console.log('\nStarting XML Person Uploader API...\n');
  
  await connectDB();
  
  app.listen(PORT, () => {
    console.log('\n' + '='.repeat(50));
    console.log('XML Person Uploader API Server Started!');
    console.log('='.repeat(50));
    console.log(`Server running on: http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`API endpoints: http://localhost:${PORT}/api`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('='.repeat(50));
    console.log('Available endpoints:');
    console.log('   POST /api/upload-xml     - Upload XML file');
    console.log('   POST /api/confirm-update - Confirm record update');
    console.log('   GET  /health            - Health check');
    console.log('='.repeat(50));
    console.log('Server is ready to accept requests!\n');
  });
};

// Graceful shutdown
const gracefulShutdown = () => {
  console.log('\nReceived shutdown signal...');
  console.log('Closing MongoDB connection...');
  mongoose.connection.close(() => {
    console.log('MongoDB connection closed');
    console.log('Server shutdown complete. Goodbye!\n');
    process.exit(0);
  });
};

// Handle shutdown signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

if (require.main === module) {
  startServer();
}

module.exports = app;