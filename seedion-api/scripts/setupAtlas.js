#!/usr/bin/env node

const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const setupAtlas = async () => {
  console.log('🚀 MongoDB Atlas Setup Helper\n');
  
  console.log('This script will help you configure MongoDB Atlas for your project.');
  console.log('Make sure you have:');
  console.log('✓ Created a MongoDB Atlas account');
  console.log('✓ Created a cluster');
  console.log('✓ Created a database user');
  console.log('✓ Configured network access');
  console.log('✓ Obtained your connection string\n');

  rl.question('Enter your MongoDB Atlas connection string: ', (connectionString) => {
    if (!connectionString.trim()) {
      console.error('❌ Connection string cannot be empty');
      rl.close();
      return;
    }

    // Validate connection string format
    if (!connectionString.includes('mongodb+srv://')) {
      console.error('❌ Invalid Atlas connection string. It should start with "mongodb+srv://"');
      rl.close();
      return;
    }

    // Add database name if not present
    let finalConnectionString = connectionString.trim();
    if (!finalConnectionString.includes('/xml_uploader_db')) {
      // Insert database name before query parameters
      if (finalConnectionString.includes('?')) {
        finalConnectionString = finalConnectionString.replace('?', '/xml_uploader_db?');
      } else {
        finalConnectionString += '/xml_uploader_db';
      }
    }

    // Update .env file
    const envPath = path.join(__dirname, '../../.env');
    
    try {
      let envContent = '';
      if (fs.existsSync(envPath)) {
        envContent = fs.readFileSync(envPath, 'utf8');
      }

      // Replace or add MONGODB_URI
      const mongoUriRegex = /^MONGODB_URI=.*$/m;
      const newMongoUri = `MONGODB_URI=${finalConnectionString}`;

      if (mongoUriRegex.test(envContent)) {
        envContent = envContent.replace(mongoUriRegex, newMongoUri);
      } else {
        envContent += `\n${newMongoUri}\n`;
      }

      fs.writeFileSync(envPath, envContent);
      
      console.log('\n✅ Successfully updated .env file with Atlas connection string');
      console.log('📁 File location:', envPath);
      console.log('\n🔄 Testing connection...');
      
      // Test the connection
      const { validateSetup } = require('./validateSetup');
      validateSetup().then(() => {
        console.log('\n🎯 Next steps:');
        console.log('1. Run: npm run seed:countries');
        console.log('2. Run: npm run create:indexes');
        console.log('3. Start development: npm run dev');
        rl.close();
      }).catch((error) => {
        console.error('\n❌ Connection test failed:', error.message);
        console.log('\n🔧 Please check:');
        console.log('- Your connection string is correct');
        console.log('- Database user credentials are valid');
        console.log('- Network access is configured');
        console.log('- Your IP address is whitelisted');
        rl.close();
      });

    } catch (error) {
      console.error('❌ Failed to update .env file:', error.message);
      rl.close();
    }
  });
};

if (require.main === module) {
  setupAtlas();
}

module.exports = { setupAtlas };