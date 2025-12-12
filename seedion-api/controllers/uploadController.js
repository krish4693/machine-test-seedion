const xmlParserService = require('../services/xmlParser');
const personService = require('../services/personService');

/**
 * Upload Controller - Handles XML file uploads and person data processing
 * Implements the main business logic for XML parsing, duplicate detection, and database operations
 */
const uploadController = {
  /**
   * Handle XML file upload and processing
   * Enhanced with comprehensive validation, sanitization, and error handling
   * POST /api/upload-xml
   * 
   * @param {Object} req - Express request object
   * @param {Object} req.file - Uploaded file (from multer middleware)
   * @param {Object} res - Express response object
   */
  uploadXML: async (req, res) => {
    const requestId = Date.now().toString(36) + Math.random().toString(36).substr(2);
    console.log(`🚀 [${requestId}] Starting XML upload processing...`);

    try {
      // Enhanced file validation with detailed error messages (Requirement 7.4)
      if (!req.file) {
        console.warn(`⚠️ [${requestId}] No file uploaded in request`);
        return res.status(400).json({
          success: false,
          message: 'No file uploaded. Please select an XML file.',
          error: 'NO_FILE_UPLOADED'
        });
      }

      // Validate file properties
      if (!req.file.buffer || req.file.buffer.length === 0) {
        console.warn(`⚠️ [${requestId}] Empty file buffer received`);
        return res.status(400).json({
          success: false,
          message: 'Uploaded file is empty.',
          error: 'EMPTY_FILE'
        });
      }

      // Additional file validation
      if (req.file.size > (parseInt(process.env.MAX_FILE_SIZE) || 10485760)) {
        console.warn(`⚠️ [${requestId}] File too large: ${req.file.size} bytes`);
        return res.status(400).json({
          success: false,
          message: 'File size exceeds the maximum allowed limit.',
          error: 'FILE_TOO_LARGE',
          details: `File size: ${req.file.size} bytes. Maximum allowed: ${parseInt(process.env.MAX_FILE_SIZE) || 10485760} bytes.`
        });
      }

      // Sanitize filename for logging (basic sanitization)
      const sanitizedFilename = req.file.originalname ? req.file.originalname.replace(/[<>:"/\\|?*]/g, '_') : 'unknown.xml';
      console.log(`📁 [${requestId}] Processing XML file: ${sanitizedFilename} (${req.file.size} bytes)`);

      // Parse XML and extract person data with enhanced error handling
      let personDataArray;
      try {
        personDataArray = await xmlParserService.processXMLFile(req.file.buffer);
        console.log(`✅ [${requestId}] XML processing completed, found ${personDataArray.length} person(s)`);
      } catch (error) {
        // Enhanced error logging for debugging (Requirement 7.3)
        console.error(`❌ [${requestId}] XML parsing error:`, {
          error: error.message,
          filename: sanitizedFilename,
          fileSize: req.file.size,
          timestamp: new Date().toISOString()
        });

        // Determine if this is a malformed XML error (Requirement 7.1)
        const isXMLParsingError = error.message.includes('XML parsing') || 
                                 error.message.includes('Malformed XML') ||
                                 error.message.includes('Invalid XML');

        return res.status(400).json({
          success: false,
          message: 'XML parsing failed. Please check your file format.',
          error: error.message
        });
      }

      // Validate extracted data
      if (!personDataArray || personDataArray.length === 0) {
        console.warn(`⚠️ [${requestId}] No valid person data extracted from XML`);
        return res.status(400).json({
          success: false,
          message: 'No valid person data found in the XML file.',
          error: 'NO_PERSON_DATA',
          details: 'The XML file was parsed successfully but did not contain any valid athlete data. Please check the file structure.'
        });
      }

      // For now, process only the first person in the XML
      // (The requirements seem to focus on single person processing)
      const personData = personDataArray[0];
      
      // Additional validation of person data
      if (!personData.name || !personData.lname) {
        console.warn(`⚠️ [${requestId}] Invalid person data: missing name or lname`);
        return res.status(400).json({
          success: false,
          message: 'Invalid person data: missing required name fields.',
          error: 'INVALID_PERSON_DATA',
          details: 'The extracted person data is missing required fields (name or lname).'
        });
      }

      console.log(`👤 [${requestId}] Processing person: ${personData.name} ${personData.lname}`);

      // Check for duplicate person with enhanced error handling
      let existingPerson;
      try {
        existingPerson = await personService.checkDuplicate(personData);
        console.log(`🔍 [${requestId}] Duplicate check completed: ${existingPerson ? 'Found' : 'Not found'}`);
      } catch (error) {
        // Enhanced database error logging (Requirement 7.3)
        console.error(`❌ [${requestId}] Duplicate check error:`, {
          error: error.message,
          personData: { name: personData.name, lname: personData.lname, ifid: personData.ifid },
          timestamp: new Date().toISOString()
        });

        return res.status(500).json({
          success: false,
          message: 'Database error occurred while checking for duplicate records.',
          error: error.message,
          details: 'There was an issue connecting to or querying the database. Please try again later.'
        });
      }

      // If duplicate found, return duplicate response for user confirmation
      if (existingPerson) {
        console.log(`🔍 [${requestId}] Duplicate found: ${existingPerson.name} ${existingPerson.lname} (ID: ${existingPerson._id})`);
        
        return res.status(200).json({
          success: false,
          message: 'A person with matching details already exists. Do you want to update the existing record?',
          status: 'duplicate',
          existingPerson: {
            _id: existingPerson._id,
            name: existingPerson.name,
            lname: existingPerson.lname,
            email: existingPerson.email,
            gender: existingPerson.gender,
            ifid: existingPerson.ifid,
            date_of_birth: existingPerson.date_of_birth,
            country_id: existingPerson.country_id
          },
          newPersonData: personData,
          details: 'Click "Yes" to update the existing record or "No" to cancel the operation.'
        });
      }

      // No duplicate found, create new person with enhanced error handling
      let createdPerson;
      try {
        createdPerson = await personService.createPerson(personData);
        console.log(`✅ [${requestId}] Person created successfully: ${createdPerson.name} ${createdPerson.lname} (ID: ${createdPerson._id})`);
      } catch (error) {
        // Enhanced database error logging (Requirement 7.3)
        console.error(`❌ [${requestId}] Person creation error:`, {
          error: error.message,
          personData: { name: personData.name, lname: personData.lname, ifid: personData.ifid },
          timestamp: new Date().toISOString()
        });

        // Check for specific database errors
        const isDuplicateKeyError = error.message.includes('duplicate key') || error.message.includes('E11000');
        const isValidationError = error.message.includes('validation') || error.message.includes('required');

        return res.status(500).json({
          success: false,
          message: isDuplicateKeyError 
            ? 'A person with these details already exists in the database.'
            : isValidationError 
              ? 'The person data failed validation requirements.'
              : 'Database error occurred while creating the person record.',
          error: error.message,
          details: isDuplicateKeyError 
            ? 'This may indicate a race condition or concurrent upload. Please refresh and try again.'
            : isValidationError 
              ? 'Please check that all required fields are properly formatted.'
              : 'There was an issue saving the data to the database. Please try again later.'
        });
      }

      // Return success response for new person creation
      return res.status(201).json({
        success: true,
        message: `Person "${createdPerson.name} ${createdPerson.lname}" has been successfully created.`,
        personId: createdPerson._id,
        status: 'created',
        person: {
          _id: createdPerson._id,
          name: createdPerson.name,
          lname: createdPerson.lname,
          email: createdPerson.email,
          gender: createdPerson.gender,
          ifid: createdPerson.ifid,
          date_of_birth: createdPerson.date_of_birth,
          country_id: createdPerson.country_id,
          createdAt: createdPerson.createdAt,
          updatedAt: createdPerson.updatedAt
        }
      });

    } catch (error) {
      // Enhanced unexpected error logging (Requirement 7.3)
      console.error(`❌ [${requestId}] Unexpected error in uploadXML:`, {
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });

      return res.status(500).json({
        success: false,
        message: 'An unexpected error occurred while processing your request.',
        error: error.message,
        details: 'This is an internal server error. Please try again later or contact support if the problem persists.'
      });
    }
  },

  /**
   * Handle confirmation of person record update
   * Enhanced with comprehensive validation, sanitization, and error handling
   * POST /api/confirm-update
   * 
   * @param {Object} req - Express request object
   * @param {string} req.body.personId - ID of person to update
   * @param {Object} req.body.personData - New person data
   * @param {Object} res - Express response object
   */
  confirmUpdate: async (req, res) => {
    const requestId = Date.now().toString(36) + Math.random().toString(36).substr(2);
    console.log(`🔄 [${requestId}] Starting update confirmation...`);

    try {
      // Enhanced request validation with detailed error messages (Requirement 7.4)
      const { personId, personData } = req.body;

      // Validate request body structure
      if (!req.body || Object.keys(req.body).length === 0) {
        console.warn(`⚠️ [${requestId}] Empty request body received`);
        return res.status(400).json({
          success: false,
          message: 'Request body is empty or missing.',
          error: 'EMPTY_REQUEST_BODY',
          details: 'The request must include personId and personData fields.'
        });
      }

      // Validate personId
      if (!personId) {
        console.warn(`⚠️ [${requestId}] Missing personId in request`);
        return res.status(400).json({
          success: false,
          message: 'Person ID is required for update confirmation.',
          error: 'MISSING_PERSON_ID'
        });
      }

      // Validate personId format (basic MongoDB ObjectId validation)
      const personIdStr = typeof personId === 'object' ? personId.toString() : personId;
      if (typeof personIdStr !== 'string' || personIdStr.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(personIdStr)) {
        console.warn(`⚠️ [${requestId}] Invalid personId format: ${personId}`);
        return res.status(400).json({
          success: false,
          message: 'Invalid Person ID format.',
          error: 'INVALID_PERSON_ID',
          details: 'Person ID must be a valid 24-character MongoDB ObjectId.'
        });
      }

      // Validate personData
      if (!personData) {
        console.warn(`⚠️ [${requestId}] Missing personData in request`);
        return res.status(400).json({
          success: false,
          message: 'Person data is required for update confirmation.',
          error: 'MISSING_PERSON_DATA'
        });
      }

      // Validate personData structure
      if (typeof personData !== 'object' || Array.isArray(personData)) {
        console.warn(`⚠️ [${requestId}] Invalid personData type:`, typeof personData);
        return res.status(400).json({
          success: false,
          message: 'Person data must be a valid object.',
          error: 'INVALID_PERSON_DATA_TYPE',
          details: 'Person data should be an object containing the person fields to update.'
        });
      }

      // Validate required fields in personData
      const requiredFields = ['name', 'lname', 'gender', 'country_id', 'date_of_birth', 'ifid'];
      const missingFields = requiredFields.filter(field => !personData[field]);
      
      if (missingFields.length > 0) {
        console.warn(`⚠️ [${requestId}] Missing required fields:`, missingFields);
        return res.status(400).json({
          success: false,
          message: `Missing required fields in person data: ${missingFields.join(', ')}`,
          error: 'MISSING_REQUIRED_FIELDS',
          details: 'All required fields must be provided for the update.'
        });
      }

      // Sanitize personId for logging
      const sanitizedPersonId = personId.replace(/[^a-fA-F0-9]/g, '');
      console.log(`🔄 [${requestId}] Confirming update for person ID: ${sanitizedPersonId}`);
      console.log(`📝 [${requestId}] Update data: ${personData.name} ${personData.lname}`);

      // Convert date_of_birth string to Date object if needed
      if (personData.date_of_birth && typeof personData.date_of_birth === 'string') {
        try {
          personData.date_of_birth = new Date(personData.date_of_birth);
          if (isNaN(personData.date_of_birth.getTime())) {
            throw new Error('Invalid date format');
          }
        } catch (dateError) {
          console.warn(`⚠️ [${requestId}] Invalid date format: ${personData.date_of_birth}`);
          return res.status(400).json({
            success: false,
            message: 'Invalid date format for date_of_birth.',
            error: 'INVALID_DATE_FORMAT',
            details: 'Date must be in a valid ISO format (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss.sssZ).'
          });
        }
      }

      // Update the existing person record with enhanced error handling
      let updatedPerson;
      try {
        updatedPerson = await personService.updatePerson(personId, personData);
        console.log(`✅ [${requestId}] Person updated successfully: ${updatedPerson.name} ${updatedPerson.lname} (ID: ${updatedPerson._id})`);
      } catch (error) {
        // Enhanced error logging for debugging (Requirement 7.3)
        console.error(`❌ [${requestId}] Person update error:`, {
          error: error.message,
          personId: sanitizedPersonId,
          personData: { name: personData.name, lname: personData.lname, ifid: personData.ifid },
          timestamp: new Date().toISOString()
        });
        
        // Check for specific error types and provide descriptive messages (Requirement 7.4)
        if (error.message.includes('not found')) {
          return res.status(404).json({
            success: false,
            message: 'The person record could not be found.',
            error: 'PERSON_NOT_FOUND',
            details: 'The person record may have been deleted or the ID is incorrect.'
          });
        }

        if (error.message.includes('validation')) {
          return res.status(400).json({
            success: false,
            message: 'The provided person data failed validation.',
            error: 'VALIDATION_ERROR',
            details: error.message
          });
        }

        if (error.message.includes('duplicate key') || error.message.includes('E11000')) {
          return res.status(409).json({
            success: false,
            message: 'A person with these details already exists.',
            error: 'DUPLICATE_PERSON',
            details: 'The update would create a duplicate record. Please check the data and try again.'
          });
        }

        return res.status(500).json({
          success: false,
          message: 'Database error occurred while updating the person record.',
          error: error.message,
          details: 'There was an issue updating the record in the database. Please try again later.'
        });
      }

      // Return success response for person update
      return res.status(200).json({
        success: true,
        message: `Person "${updatedPerson.name} ${updatedPerson.lname}" has been successfully updated.`,
        personId: updatedPerson._id,
        status: 'updated',
        person: {
          _id: updatedPerson._id,
          name: updatedPerson.name,
          lname: updatedPerson.lname,
          email: updatedPerson.email,
          gender: updatedPerson.gender,
          ifid: updatedPerson.ifid,
          date_of_birth: updatedPerson.date_of_birth,
          country_id: updatedPerson.country_id,
          createdAt: updatedPerson.createdAt,
          updatedAt: updatedPerson.updatedAt
        }
      });

    } catch (error) {
      // Enhanced unexpected error logging (Requirement 7.3)
      console.error(`❌ [${requestId}] Unexpected error in confirmUpdate:`, {
        error: error.message,
        stack: error.stack,
        requestBody: req.body,
        timestamp: new Date().toISOString()
      });

      return res.status(500).json({
        success: false,
        message: 'An unexpected error occurred while processing the update confirmation.',
        error: error.message,
        details: 'This is an internal server error. Please try again later or contact support if the problem persists.'
      });
    }
  }
};

module.exports = uploadController;