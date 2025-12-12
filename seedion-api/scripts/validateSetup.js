const mongoose = require('mongoose');
require('dotenv').config();
const { Person, Country } = require('../models');

const validateSetup = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/xml_uploader_db';
    
    // Check if using Atlas or local MongoDB
    const isAtlas = mongoURI.includes('mongodb+srv://');
    const dbType = isAtlas ? 'MongoDB Atlas' : 'Local MongoDB';
    
    console.log(`🔗 Connecting to ${dbType}...`);
    await mongoose.connect(mongoURI);
    console.log(`✅ Connected to ${dbType}`);

    // Check countries
    const countryCount = await Country.countDocuments();
    console.log(`✅ Found ${countryCount} countries in database`);

    // Test country lookup
    const testCountry = await Country.findOne({ code: 'JPN' });
    if (testCountry) {
      console.log(`✅ Country lookup working: ${testCountry.name} (${testCountry.code})`);
    }

    // Test Person model validation
    const testPerson = new Person({
      name: 'Test',
      lname: 'User',
      gender: 'Male',
      country_id: testCountry._id,
      date_of_birth: new Date('1990-01-01'),
      ifid: 'TEST001'
    });

    const validationResult = testPerson.validateSync();
    if (!validationResult) {
      console.log('✅ Person model validation working');
    } else {
      console.log('❌ Person model validation failed:', validationResult.message);
    }

    // Check indexes (they will be created when first document is inserted)
    try {
      const indexes = await Person.collection.getIndexes();
      const expectedIndexes = ['email_1', 'name_1_lname_1_ifid_1', 'ifid_1'];
      const hasAllIndexes = expectedIndexes.every(index => 
        Object.keys(indexes).includes(index)
      );

      if (hasAllIndexes) {
        console.log('✅ All required indexes are present');
      } else {
        console.log('⚠️  Indexes will be created when first document is inserted');
        console.log('Available indexes:', Object.keys(indexes));
      }
    } catch (error) {
      if (error.message.includes('ns does not exist')) {
        console.log('⚠️  People collection does not exist yet - indexes will be created on first insert');
      } else {
        throw error;
      }
    }

    console.log('\n🎉 Database setup validation completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Validation failed:', error.message);
    
    // Provide helpful error messages for common Atlas issues
    if (error.message.includes('authentication failed')) {
      console.error('\n💡 Atlas Setup Help:');
      console.error('   - Check your username and password in the connection string');
      console.error('   - Ensure the database user has "Read and write to any database" permissions');
      console.error('   - URL encode special characters in your password');
    } else if (error.message.includes('connection') || error.message.includes('timeout')) {
      console.error('\n💡 Atlas Setup Help:');
      console.error('   - Check your network access settings in Atlas');
      console.error('   - Ensure your IP address is whitelisted');
      console.error('   - Verify your internet connection');
    } else if (error.message.includes('MONGODB_URI')) {
      console.error('\n💡 Setup Help:');
      console.error('   - Make sure your .env file contains a valid MONGODB_URI');
      console.error('   - For Atlas: mongodb+srv://username:password@cluster.mongodb.net/dbname');
      console.error('   - For local: mongodb://localhost:27017/xml_uploader_db');
    }
    
    process.exit(1);
  }
};

if (require.main === module) {
  validateSetup();
}

module.exports = { validateSetup };