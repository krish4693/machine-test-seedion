const request = require('supertest');
const app = require('../server');
const path = require('path');
const fs = require('fs');
const Person = require('../models/Person');

describe('Upload Controller', () => {
  describe('POST /api/upload-xml', () => {
    it('should return error when no file is uploaded', async () => {
      const response = await request(app)
        .post('/api/upload-xml')
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        message: 'No file uploaded. Please select an XML file.',
        error: 'NO_FILE_UPLOADED'
      });
    });

    it('should return error when non-XML file is uploaded', async () => {
      // Create a temporary text file
      const testFilePath = path.join(__dirname, 'temp-test.txt');
      fs.writeFileSync(testFilePath, 'This is not an XML file');

      const response = await request(app)
        .post('/api/upload-xml')
        .attach('file', testFilePath)
        .expect(400);

      // Clean up
      fs.unlinkSync(testFilePath);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid file extension');
    });

    it('should return error when empty XML file is uploaded', async () => {
      // Create a temporary empty XML file
      const testFilePath = path.join(__dirname, 'temp-empty.xml');
      fs.writeFileSync(testFilePath, '');

      const response = await request(app)
        .post('/api/upload-xml')
        .attach('file', testFilePath)
        .expect(400);

      // Clean up
      fs.unlinkSync(testFilePath);

      expect(response.body).toEqual({
        success: false,
        message: 'Uploaded file is empty.',
        error: 'EMPTY_FILE'
      });
    });

    it('should return error for malformed XML', async () => {
      // Create a malformed XML file
      const testFilePath = path.join(__dirname, 'temp-malformed.xml');
      fs.writeFileSync(testFilePath, '<invalid><xml>missing closing tag');

      const response = await request(app)
        .post('/api/upload-xml')
        .attach('file', testFilePath)
        .expect(400);

      // Clean up
      fs.unlinkSync(testFilePath);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('XML parsing failed. Please check your file format.');
    });

    it('should handle multer file filter errors correctly', async () => {
      // Create a JSON file (invalid type)
      const testFilePath = path.join(__dirname, 'temp-test.json');
      fs.writeFileSync(testFilePath, '{"test": "data"}');

      const response = await request(app)
        .post('/api/upload-xml')
        .attach('file', testFilePath)
        .expect(400);

      // Clean up
      fs.unlinkSync(testFilePath);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INVALID_FILE_TYPE');
    });
  });

  describe('POST /api/confirm-update', () => {
    it('should return error when personId is missing', async () => {
      const response = await request(app)
        .post('/api/confirm-update')
        .send({
          personData: { name: 'Test', lname: 'User' }
        })
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        message: 'Person ID is required for update confirmation.',
        error: 'MISSING_PERSON_ID'
      });
    });

    it('should return error when personData is missing', async () => {
      const response = await request(app)
        .post('/api/confirm-update')
        .send({
          personId: '507f1f77bcf86cd799439011'
        })
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        message: 'Person data is required for update confirmation.',
        error: 'MISSING_PERSON_DATA'
      });
    });
  });
});