const Person = require('../models/Person');

/**
 * Person Service - Handles person-related database operations
 * Implements duplicate detection, creation, and update functionality
 */
const personService = {
  /**
   * Check for duplicate person records in the database
   * Enhanced with comprehensive error handling and logging
   * Priority order: IFId > Email > Composite key (name + lname + ifid)
   * 
   * @param {Object} personData - Person data to check for duplicates
   * @param {string} personData.name - Given name
   * @param {string} personData.lname - Family name  
   * @param {string} personData.ifid - International Federation ID
   * @param {string} [personData.email] - Email address (optional)
   * @returns {Object|null} - Existing person record or null if no duplicate found
   */
  checkDuplicate: async (personData) => {
    try {
      // Input validation
      if (!personData || typeof personData !== 'object') {
        throw new Error('Invalid person data provided for duplicate check');
      }

      console.log('🔍 Starting duplicate check with priority order: IFId > Email > Composite key');

      // Priority 1: Check by IFId if present (primary unique identifier)
      if (personData.ifid && personData.ifid.trim() !== '') {
        console.log(`🔍 Checking for duplicate by IFId: ${personData.ifid.trim()}`);
        try {
          const duplicateByIFId = await Person.findOne({ 
            ifid: personData.ifid.trim() 
          });
          if (duplicateByIFId) {
            console.log(`✅ Duplicate found by IFId: ${duplicateByIFId.name} ${duplicateByIFId.lname} (ID: ${duplicateByIFId._id})`);
            return duplicateByIFId;
          }
        } catch (error) {
          console.error('❌ Error during IFId duplicate check:', error.message);
          throw new Error(`IFId duplicate check failed: ${error.message}`);
        }
      }

      // Priority 2: Check by email if available and not empty
      if (personData.email && personData.email.trim() !== '') {
        console.log(`🔍 Checking for duplicate by email: ${personData.email.trim()}`);
        try {
          const duplicateByEmail = await Person.findOne({ 
            email: personData.email.trim().toLowerCase() 
          });
          if (duplicateByEmail) {
            console.log(`✅ Duplicate found by email: ${duplicateByEmail.name} ${duplicateByEmail.lname} (ID: ${duplicateByEmail._id})`);
            return duplicateByEmail;
          }
        } catch (error) {
          console.error('❌ Error during email duplicate check:', error.message);
          throw new Error(`Email duplicate check failed: ${error.message}`);
        }
      }

      // Priority 3: Check by composite key (name + lname + ifid)
      if (personData.name && personData.lname && personData.ifid) {
        console.log(`🔍 Checking for duplicate by composite key: ${personData.name.trim()} ${personData.lname.trim()} + ${personData.ifid.trim()}`);
        try {
          const duplicateByComposite = await Person.findOne({
            name: personData.name.trim(),
            lname: personData.lname.trim(),
            ifid: personData.ifid.trim()
          });
          if (duplicateByComposite) {
            console.log(`✅ Duplicate found by composite key: ${duplicateByComposite.name} ${duplicateByComposite.lname} (ID: ${duplicateByComposite._id})`);
            return duplicateByComposite;
          }
        } catch (error) {
          console.error('❌ Error during composite key duplicate check:', error.message);
          throw new Error(`Composite key duplicate check failed: ${error.message}`);
        }
      }

      // No duplicate found
      console.log('✅ No duplicate found');
      return null;
    } catch (error) {
      // Enhanced error logging for debugging (Requirement 7.3)
      console.error('❌ Error checking for duplicates:', {
        error: error.message,
        personData: {
          name: personData?.name,
          lname: personData?.lname,
          ifid: personData?.ifid,
          email: personData?.email ? '[REDACTED]' : undefined
        },
        timestamp: new Date().toISOString()
      });
      throw new Error(`Duplicate check failed: ${error.message}`);
    }
  },

  /**
   * Create a new person record in the database
   * Enhanced with comprehensive validation and error handling
   * 
   * @param {Object} personData - Person data to create
   * @param {string} personData.name - Given name
   * @param {string} personData.lname - Family name
   * @param {string} personData.gender - Gender (Male/Female)
   * @param {string} personData.country_id - Country ObjectId
   * @param {Date} personData.date_of_birth - Date of birth
   * @param {string} personData.ifid - International Federation ID
   * @param {string} [personData.email] - Email address (optional)
   * @returns {Object} - Created person document
   */
  createPerson: async (personData) => {
    try {
      // Input validation
      if (!personData || typeof personData !== 'object') {
        throw new Error('Invalid person data provided for creation');
      }

      console.log(`👤 Creating new person: ${personData.name} ${personData.lname}`);

      // Validate required fields with detailed error messages
      const requiredFields = ['name', 'lname', 'gender', 'country_id', 'date_of_birth', 'ifid'];
      const missingFields = [];
      const emptyFields = [];

      for (const field of requiredFields) {
        if (!personData[field]) {
          missingFields.push(field);
        } else if (typeof personData[field] === 'string' && personData[field].trim() === '') {
          emptyFields.push(field);
        }
      }

      if (missingFields.length > 0) {
        throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
      }

      if (emptyFields.length > 0) {
        throw new Error(`Empty required fields: ${emptyFields.join(', ')}`);
      }

      // Additional field validation
      if (personData.gender && !['Male', 'Female', 'Unknown'].includes(personData.gender)) {
        throw new Error(`Invalid gender value: ${personData.gender}. Must be Male, Female, or Unknown`);
      }

      if (personData.date_of_birth && !(personData.date_of_birth instanceof Date)) {
        throw new Error('date_of_birth must be a valid Date object');
      }

      // Create new person document with sanitized data
      const person = new Person({
        name: personData.name.toString().trim(),
        lname: personData.lname.toString().trim(),
        gender: personData.gender,
        country_id: personData.country_id,
        date_of_birth: personData.date_of_birth,
        ifid: personData.ifid.toString().trim(),
        email: personData.email ? personData.email.toString().trim().toLowerCase() : ''
      });

      console.log('💾 Saving person to database...');

      // Save to database with enhanced error handling
      let savedPerson;
      try {
        savedPerson = await person.save();
        console.log(`✅ Person created successfully: ${savedPerson.name} ${savedPerson.lname} (ID: ${savedPerson._id})`);
      } catch (saveError) {
        // Handle specific MongoDB errors
        if (saveError.code === 11000) {
          const duplicateField = Object.keys(saveError.keyPattern || {})[0] || 'unknown';
          throw new Error(`Duplicate value for field '${duplicateField}'. A person with this ${duplicateField} already exists.`);
        }

        if (saveError.name === 'ValidationError') {
          const validationErrors = Object.values(saveError.errors).map(err => err.message);
          throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
        }

        if (saveError.name === 'CastError') {
          throw new Error(`Invalid data type for field '${saveError.path}': ${saveError.message}`);
        }

        throw saveError;
      }

      return savedPerson;
    } catch (error) {
      // Enhanced error logging for debugging (Requirement 7.3)
      console.error('❌ Error creating person:', {
        error: error.message,
        personData: {
          name: personData?.name,
          lname: personData?.lname,
          gender: personData?.gender,
          ifid: personData?.ifid,
          email: personData?.email ? '[REDACTED]' : undefined
        },
        timestamp: new Date().toISOString()
      });
      throw new Error(`Person creation failed: ${error.message}`);
    }
  },

  /**
   * Update an existing person record in the database
   * Enhanced with comprehensive validation and error handling
   * 
   * @param {string} personId - MongoDB ObjectId of the person to update
   * @param {Object} personData - Updated person data
   * @param {string} personData.name - Given name
   * @param {string} personData.lname - Family name
   * @param {string} personData.gender - Gender (Male/Female)
   * @param {string} personData.country_id - Country ObjectId
   * @param {Date} personData.date_of_birth - Date of birth
   * @param {string} personData.ifid - International Federation ID
   * @param {string} [personData.email] - Email address (optional)
   * @returns {Object} - Updated person document
   */
  updatePerson: async (personId, personData) => {
    try {
      // Input validation
      if (!personId) {
        throw new Error('Person ID is required for update');
      }

      if (!personData || typeof personData !== 'object') {
        throw new Error('Invalid person data provided for update');
      }

      // Validate personId format (basic MongoDB ObjectId validation)
      const personIdStr = typeof personId === 'object' ? personId.toString() : personId;
      if (typeof personIdStr !== 'string' || personIdStr.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(personIdStr)) {
        throw new Error('Invalid Person ID format. Must be a valid 24-character MongoDB ObjectId');
      }

      console.log(`🔄 Updating person with ID: ${personId}`);

      // Validate required fields with detailed error messages
      const requiredFields = ['name', 'lname', 'gender', 'country_id', 'date_of_birth', 'ifid'];
      const missingFields = [];
      const emptyFields = [];

      for (const field of requiredFields) {
        if (!personData[field]) {
          missingFields.push(field);
        } else if (typeof personData[field] === 'string' && personData[field].trim() === '') {
          emptyFields.push(field);
        }
      }

      if (missingFields.length > 0) {
        throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
      }

      if (emptyFields.length > 0) {
        throw new Error(`Empty required fields: ${emptyFields.join(', ')}`);
      }

      // Additional field validation
      if (personData.gender && !['Male', 'Female', 'Unknown'].includes(personData.gender)) {
        throw new Error(`Invalid gender value: ${personData.gender}. Must be Male, Female, or Unknown`);
      }

      if (personData.date_of_birth && !(personData.date_of_birth instanceof Date)) {
        throw new Error('date_of_birth must be a valid Date object');
      }

      // Prepare update data with sanitization
      const updateData = {
        name: personData.name.toString().trim(),
        lname: personData.lname.toString().trim(),
        gender: personData.gender,
        country_id: personData.country_id,
        date_of_birth: personData.date_of_birth,
        ifid: personData.ifid.toString().trim(),
        email: personData.email ? personData.email.toString().trim().toLowerCase() : ''
      };

      console.log(`💾 Updating person: ${updateData.name} ${updateData.lname}`);

      // Update person document with enhanced error handling
      let updatedPerson;
      try {
        updatedPerson = await Person.findByIdAndUpdate(
          personId,
          updateData,
          { 
            new: true, // Return updated document
            runValidators: true // Run schema validation
          }
        );
      } catch (updateError) {
        // Handle specific MongoDB errors
        if (updateError.code === 11000) {
          const duplicateField = Object.keys(updateError.keyPattern || {})[0] || 'unknown';
          throw new Error(`Duplicate value for field '${duplicateField}'. A person with this ${duplicateField} already exists.`);
        }

        if (updateError.name === 'ValidationError') {
          const validationErrors = Object.values(updateError.errors).map(err => err.message);
          throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
        }

        if (updateError.name === 'CastError') {
          if (updateError.path === '_id') {
            throw new Error(`Invalid Person ID format: ${personId}`);
          }
          throw new Error(`Invalid data type for field '${updateError.path}': ${updateError.message}`);
        }

        throw updateError;
      }

      if (!updatedPerson) {
        throw new Error(`Person with ID ${personId} not found. The record may have been deleted.`);
      }

      console.log(`✅ Person updated successfully: ${updatedPerson.name} ${updatedPerson.lname} (ID: ${updatedPerson._id})`);
      return updatedPerson;
    } catch (error) {
      // Enhanced error logging for debugging (Requirement 7.3)
      console.error('❌ Error updating person:', {
        error: error.message,
        personId: personId,
        personData: {
          name: personData?.name,
          lname: personData?.lname,
          gender: personData?.gender,
          ifid: personData?.ifid,
          email: personData?.email ? '[REDACTED]' : undefined
        },
        timestamp: new Date().toISOString()
      });
      throw new Error(`Person update failed: ${error.message}`);
    }
  }
};

module.exports = personService;