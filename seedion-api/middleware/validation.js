/**
 * Validation and Sanitization Middleware
 * Provides request validation, input sanitization, and security enhancements
 */

/**
 * Sanitize string input to prevent XSS and injection attacks
 * @param {string} input - Input string to sanitize
 * @returns {string} Sanitized string
 */
const sanitizeString = (input) => {
  if (typeof input !== 'string') {
    return input;
  }
  
  // Remove potentially dangerous characters and HTML tags
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[<>'"&]/g, (match) => { // Escape dangerous characters
      const escapeMap = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;'
      };
      return escapeMap[match];
    })
    .trim();
};

/**
 * Recursively sanitize object properties
 * @param {any} obj - Object to sanitize
 * @returns {any} Sanitized object
 */
const sanitizeObject = (obj) => {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  
  if (typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      // Sanitize both key and value
      const sanitizedKey = sanitizeString(key);
      sanitized[sanitizedKey] = sanitizeObject(value);
    }
    return sanitized;
  }
  
  return obj;
};

/**
 * Middleware to sanitize request body
 * Applies input sanitization to prevent XSS and injection attacks
 */
const sanitizeRequestBody = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    try {
      req.body = sanitizeObject(req.body);
      console.log('🧹 Request body sanitized');
    } catch (error) {
      console.error('❌ Error sanitizing request body:', error.message);
      return res.status(400).json({
        success: false,
        message: 'Invalid request data format.',
        error: 'SANITIZATION_ERROR',
        details: 'The request data could not be processed safely.'
      });
    }
  }
  next();
};

/**
 * Middleware to validate request size and structure
 * Prevents oversized requests and malformed data
 */
const validateRequest = (req, res, next) => {
  // Check request size (additional to express.json limit)
  const contentLength = parseInt(req.get('content-length') || '0');
  const maxSize = parseInt(process.env.MAX_REQUEST_SIZE) || 1048576; // 1MB default
  
  if (contentLength > maxSize) {
    console.warn(`⚠️ Request too large: ${contentLength} bytes (max: ${maxSize})`);
    return res.status(413).json({
      success: false,
      message: 'Request payload too large.',
      error: 'PAYLOAD_TOO_LARGE',
      details: `Request size: ${contentLength} bytes. Maximum allowed: ${maxSize} bytes.`
    });
  }
  
  // Validate content type for POST requests (skip for test environment)
  if (req.method === 'POST' && 
      process.env.NODE_ENV !== 'test' && 
      !req.is('multipart/form-data') && 
      !req.is('application/json')) {
    console.warn(`⚠️ Invalid content type: ${req.get('content-type')}`);
    return res.status(400).json({
      success: false,
      message: 'Invalid content type.',
      error: 'INVALID_CONTENT_TYPE',
      details: 'Expected application/json or multipart/form-data.'
    });
  }
  
  next();
};

/**
 * Middleware to log request details for debugging
 * Provides detailed logging for troubleshooting (Requirement 7.3)
 */
const logRequest = (req, res, next) => {
  const requestId = Date.now().toString(36) + Math.random().toString(36).substr(2);
  req.requestId = requestId;
  
  console.log(`📥 [${requestId}] ${req.method} ${req.path}`, {
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent'),
    contentType: req.get('content-type'),
    contentLength: req.get('content-length'),
    timestamp: new Date().toISOString()
  });
  
  // Log response when it finishes
  const originalSend = res.send;
  res.send = function(data) {
    console.log(`📤 [${requestId}] Response: ${res.statusCode}`, {
      responseSize: data ? data.length : 0,
      timestamp: new Date().toISOString()
    });
    originalSend.call(this, data);
  };
  
  next();
};

/**
 * Error handling middleware for validation errors
 * Provides consistent error responses for validation failures
 */
const handleValidationError = (error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    console.error(`❌ [${req.requestId}] JSON parsing error:`, error.message);
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body.',
      error: 'JSON_PARSE_ERROR',
      details: 'Please check your request format and try again.'
    });
  }
  
  if (error.type === 'entity.too.large') {
    console.error(`❌ [${req.requestId}] Request too large:`, error.message);
    return res.status(413).json({
      success: false,
      message: 'Request payload too large.',
      error: 'PAYLOAD_TOO_LARGE',
      details: 'Please reduce the size of your request and try again.'
    });
  }
  
  next(error);
};

module.exports = {
  sanitizeString,
  sanitizeObject,
  sanitizeRequestBody,
  validateRequest,
  logRequest,
  handleValidationError
};