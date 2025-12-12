const express = require('express');
const uploadController = require('../controllers/uploadController');
const { upload, handleMulterError } = require('../middleware/upload');

const router = express.Router();

// Upload XML file endpoint with multer middleware for file handling
router.post('/upload-xml', upload, handleMulterError, uploadController.uploadXML);

// Confirm update endpoint (no file upload needed)
router.post('/confirm-update', uploadController.confirmUpdate);

module.exports = router;