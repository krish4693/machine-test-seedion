const mongoose = require('mongoose');

const connectTestDB = async () => {
  const mongoURI = 'mongodb://localhost:27017/xml_uploader_db_test';
  
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoURI);
  }
};

const disconnectTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

const clearTestDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
};

module.exports = {
  connectTestDB,
  disconnectTestDB,
  clearTestDB
};