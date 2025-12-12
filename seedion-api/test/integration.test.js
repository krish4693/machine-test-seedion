const request = require('supertest');
const app = require('../server');

describe('API Integration Tests', () => {
  describe('Health Check', () => {
    it('should return OK status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toEqual({
        status: 'OK',
        message: 'Server is running'
      });
    });
  });

  describe('API Endpoints', () => {
    it('should have upload-xml endpoint available', async () => {
      const response = await request(app)
        .post('/api/upload-xml')
        .expect(400); // Should return 400 because no file is uploaded

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('No file uploaded. Please select an XML file.');
    });

    it('should have confirm-update endpoint available', async () => {
      const response = await request(app)
        .post('/api/confirm-update')
        .send({})
        .expect(400); // Should return 400 because required fields are missing

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Request body is empty or missing.');
    });
  });
});