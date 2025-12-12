const mongoose = require('mongoose');

const personSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true
  },                    // GivenName from XML
  lname: { 
    type: String, 
    required: true,
    trim: true
  },                   // FamilyName from XML
  gender: { 
    type: String, 
    required: true,
    enum: ['Male', 'Female']
  },                  // Gender from XML (M/F converted to Male/Female)
  country_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    ref: 'Country'
  }, // Organisation resolved to country ObjectId
  date_of_birth: { 
    type: Date, 
    required: true 
  },             // BirthDate from XML
  ifid: { 
    type: String, 
    required: true,
    trim: true
  },                    // IFId from XML
  email: { 
    type: String, 
    default: '',
    trim: true,
    lowercase: true
  }                      // Optional field for duplicate checking
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Indexes for efficient duplicate checking
personSchema.index({ email: 1 });
personSchema.index({ name: 1, lname: 1, ifid: 1 });
personSchema.index({ ifid: 1 });

module.exports = mongoose.model('Person', personSchema);