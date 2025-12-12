const mongoose = require('mongoose');
require('dotenv').config();
const { Person, Country } = require('../models');

const createIndexes = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/xml_uploader_db';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Ensure indexes are created by calling ensureIndexes
    await Person.ensureIndexes();
    console.log('✅ Person indexes created');

    await Country.ensureIndexes();
    console.log('✅ Country indexes created');

    // Verify indexes
    const personIndexes = await Person.collection.getIndexes();
    console.log('Person indexes:', Object.keys(personIndexes));

    const countryIndexes = await Country.collection.getIndexes();
    console.log('Country indexes:', Object.keys(countryIndexes));

    console.log('🎉 Index creation completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Index creation failed:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  createIndexes();
}

module.exports = { createIndexes };