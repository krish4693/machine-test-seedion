const mongoose = require('mongoose');
require('dotenv').config();
const Country = require('../models/Country');

// Sample country data for testing
const countries = [
  { name: 'United States', code: 'USA', iso_code: 'USA' },
  { name: 'Japan', code: 'JPN', iso_code: 'JPN' },
  { name: 'United Kingdom', code: 'GBR', iso_code: 'GBR' },
  { name: 'Australia', code: 'AUS', iso_code: 'AUS' },
  { name: 'Canada', code: 'CAN', iso_code: 'CAN' },
  { name: 'Germany', code: 'GER', iso_code: 'DEU' },
  { name: 'France', code: 'FRA', iso_code: 'FRA' },
  { name: 'Spain', code: 'ESP', iso_code: 'ESP' },
  { name: 'Italy', code: 'ITA', iso_code: 'ITA' },
  { name: 'South Korea', code: 'KOR', iso_code: 'KOR' },
  { name: 'China', code: 'CHN', iso_code: 'CHN' },
  { name: 'Brazil', code: 'BRA', iso_code: 'BRA' },
  { name: 'Mexico', code: 'MEX', iso_code: 'MEX' },
  { name: 'Argentina', code: 'ARG', iso_code: 'ARG' },
  { name: 'South Africa', code: 'RSA', iso_code: 'ZAF' },
  { name: 'New Zealand', code: 'NZL', iso_code: 'NZL' },
  { name: 'Sweden', code: 'SWE', iso_code: 'SWE' },
  { name: 'Norway', code: 'NOR', iso_code: 'NOR' },
  { name: 'Denmark', code: 'DEN', iso_code: 'DNK' },
  { name: 'Netherlands', code: 'NED', iso_code: 'NLD' }
];

const seedCountries = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/xml_uploader_db';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Check if countries already exist
    const existingCount = await Country.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing countries. Skipping seeding.`);
      process.exit(0);
    }

    // Insert sample countries
    const insertedCountries = await Country.insertMany(countries);
    console.log(`Inserted ${insertedCountries.length} countries`);

    console.log('Country seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding countries:', error);
    process.exit(1);
  }
};

// Run the seeder if this file is executed directly
if (require.main === module) {
  seedCountries();
}

module.exports = { seedCountries, countries };