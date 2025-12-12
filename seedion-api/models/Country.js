const mongoose = require('mongoose');

const countrySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    minlength: 2,
    maxlength: 3
  },
  iso_code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    length: 3
  }
}, {
  timestamps: true
});

// Indexes are automatically created for unique fields, so we don't need to add them separately

module.exports = mongoose.model('Country', countrySchema);