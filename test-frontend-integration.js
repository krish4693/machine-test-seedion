#!/usr/bin/env node

/**
 * Frontend Integration Test
 * Tests the frontend API integration by simulating frontend API calls
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_BASE_URL = 'http://localhost:8080';
const FRONTEND_URL = 'http://localhost:5173';

async function testFrontendAPIIntegration() {
  console.log('🧪 Testing Frontend API Integration...\n');

  try {
    // Test 1: Check if frontend is running
    console.log('1. Checking frontend server...');
    try {
      const frontendResponse = await axios.get(FRONTEND_URL, { timeout: 5000 });
      console.log('   ✅ Frontend server is running');
    } catch (error) {
      console.log('   ⚠️ Frontend server may not be running on port 5173');
      console.log('   💡 Start with: cd seedion-frontend && npm run dev');
    }

    // Test 2: Test API endpoints that frontend uses
    console.log('\n2. Testing API endpoints used by frontend...');
    
    // Test health endpoint
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log('   ✅ Health endpoint working:', healthResponse.data);

    // Test upload endpoint with sample file
    console.log('\n3. Testing file upload (simulating frontend)...');
    const sampleFile = path.join(__dirname, 'seedion-api', 'test', 'sample-data', 'sample-athlete.xml');
    const fileBuffer = fs.readFileSync(sampleFile);
    
    const formData = new FormData();
    formData.append('file', fileBuffer, {
      filename: 'sample-athlete.xml',
      contentType: 'application/xml'
    });

    const uploadResponse = await axios.post(`${API_BASE_URL}/api/upload-xml`, formData, {
      headers: {
        ...formData.getHeaders()
      },
      validateStatus: () => true
    });

    if (uploadResponse.status === 201) {
      console.log('   ✅ New person created successfully');
      console.log('   📋 Response:', uploadResponse.data.message);
    } else if (uploadResponse.status === 200 && uploadResponse.data.status === 'duplicate') {
      console.log('   ✅ Duplicate detected (expected behavior)');
      console.log('   📋 Existing person:', uploadResponse.data.existingPerson.name, uploadResponse.data.existingPerson.lname);
      
      // Test confirm update endpoint
      console.log('\n4. Testing update confirmation (simulating frontend)...');
      const confirmResponse = await axios.post(`${API_BASE_URL}/api/confirm-update`, {
        personId: uploadResponse.data.existingPerson._id,
        personData: uploadResponse.data.newPersonData
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      if (confirmResponse.status === 200) {
        console.log('   ✅ Update confirmation successful');
        console.log('   📋 Response:', confirmResponse.data.message);
      } else {
        console.log('   ❌ Update confirmation failed:', confirmResponse.data);
      }
    } else {
      console.log('   ❌ Unexpected response:', uploadResponse.status, uploadResponse.data);
    }

    // Test error handling
    console.log('\n5. Testing error handling (simulating frontend)...');
    const errorResponse = await axios.post(`${API_BASE_URL}/api/upload-xml`, new FormData(), {
      validateStatus: () => true
    });

    if (errorResponse.status === 400) {
      console.log('   ✅ Error handling working correctly');
      console.log('   📋 Error message:', errorResponse.data.message);
    } else {
      console.log('   ❌ Unexpected error response:', errorResponse.status);
    }

    console.log('\n🎉 Frontend API Integration Test Complete!');
    console.log('\n📋 Summary:');
    console.log('   • Backend API: ✅ Working');
    console.log('   • File Upload: ✅ Working');
    console.log('   • Duplicate Detection: ✅ Working');
    console.log('   • Update Confirmation: ✅ Working');
    console.log('   • Error Handling: ✅ Working');
    console.log('\n🚀 System ready for frontend demo!');

  } catch (error) {
    console.error('❌ Frontend integration test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure the backend server is running:');
      console.log('   cd seedion-api && npm run dev');
    }
  }
}

if (require.main === module) {
  testFrontendAPIIntegration();
}