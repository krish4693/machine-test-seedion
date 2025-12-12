const multer = require('multer');

/**
 * Multer middleware configuration for XML file uploads
 * Handles file validation, size limits, and memory storage
 */

// Configure multer for memory storage (files stored in memory as Buffer)
const storage = multer.memoryStorage();

// File filter to accept only XML files
const fileFilter = (req, file, cb) => {
  // Check file extension
  if (file.originalname.toLowerCase().endsWith('.xml')) {
    // Check MIME type (some browsers may send different MIME types for XML)
    const allowedMimeTypes = [
      'text/xml',
      'application/xml',
      'application/x-xml',
      'text/plain' // Some systems send XML as text/plain
    ];
    
    if (allowedMimeTypes.includes(file.mimetype) || file.mimetype.includes('xml')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only XML files are allowed.'), false);
    }
  } else {
    cb(new Error('Invalid file extension. Only .xml files are allowed.'), false);
  }
};

// Configure multer with storage, file filter, and limits
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760, // 10MB default
    files: 1 // Only allow single file upload
  }
});

// Enhanced error handling middleware for multer errors with detailed messages (Requirement 7.4)
const handleMulterError = (error, req, res, next) => {
  const requestId = req.requestId || 'unknown';
  
  if (error instanceof multer.MulterError) {
    // Enhanced error logging for debugging (Requirement 7.3)
    console.error(`❌ [${requestId}] Multer error:`, {
      code: error.code,
      message: error.message,
      field: error.field,
      timestamp: new Date().toISOString()
    });

    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 10485760;
        return res.status(400).json({
          success: false,
          message: 'The uploaded file is too large.',
          error: 'FILE_TOO_LARGE',
          details: `Maximum file size allowed is ${Math.round(maxSize / 1024 / 1024)}MB. Please compress your file or choose a smaller one.`
        });
      case 'LIMIT_FILE_COUNT':
        return res.status(400).json({
          success: false,
          message: 'Too many files uploaded.',
          error: 'TOO_MANY_FILES',
          details: 'Only one XML file is allowed per upload. Please select a single file and try again.'
        });
      case 'LIMIT_UNEXPECTED_FILE':
        return res.status(400).json({
          success: false,
          message: 'Unexpected file field in upload.',
          error: 'UNEXPECTED_FILE_FIELD',
          details: 'Please use "file" as the field name when uploading your XML file.'
        });
      case 'LIMIT_PART_COUNT':
        return res.status(400).json({
          success: false,
          message: 'Too many form parts in upload.',
          error: 'TOO_MANY_PARTS',
          details: 'The upload contains too many form fields. Please simplify your request.'
        });
      case 'LIMIT_FIELD_KEY':
        return res.status(400).json({
          success: false,
          message: 'Field name too long.',
          error: 'FIELD_NAME_TOO_LONG',
          details: 'One of the form field names is too long. Please use shorter field names.'
        });
      case 'LIMIT_FIELD_VALUE':
        return res.status(400).json({
          success: false,
          message: 'Field value too long.',
          error: 'FIELD_VALUE_TOO_LONG',
          details: 'One of the form field values is too long. Please reduce the field value size.'
        });
      case 'LIMIT_FIELD_COUNT':
        return res.status(400).json({
          success: false,
          message: 'Too many form fields.',
          error: 'TOO_MANY_FIELDS',
          details: 'The upload contains too many form fields. Please reduce the number of fields.'
        });
      default:
        return res.status(400).json({
          success: false,
          message: 'File upload error occurred.',
          error: error.code || 'UPLOAD_ERROR',
          details: error.message || 'An unknown error occurred during file upload. Please try again.'
        });
    }
  } else if (error) {
    // Enhanced logging for custom file filter errors (Requirement 7.3)
    console.error(`❌ [${requestId}] File filter error:`, {
      message: error.message,
      timestamp: new Date().toISOString()
    });

    // Custom file filter errors with descriptive messages (Requirement 7.4)
    return res.status(400).json({
      success: false,
      message: error.message,
      error: 'INVALID_FILE_TYPE',
      details: 'Please ensure you are uploading a valid XML file with the .xml extension.'
    });
  }
  next();
};

module.exports = {
  upload: upload.single('file'), // Expect single file with field name 'file'
  handleMulterError
};