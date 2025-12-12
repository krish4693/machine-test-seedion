const mongoose = require('mongoose');
const personService = require('../services/personService');
const Person = require('../models/Person');
const Country = require('../models/Country');

// Test database setup
beforeAll(async () => {
  // Connect to test database
  const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/xml_uploader_test';
  await mongoose.connect(mongoUri);
  
  // Create a test country for foreign key references
  const testCountry = new Country({
    name: 'Test Country',
    code: 'TC',
    iso_code: 'TC'
  });
  await testCountry.save();
  global.testCountryId = testCountry._id;
});

afterAll(async () => {
  // Clean up test data
  await Person.deleteMany({});
  await Country.deleteMany({});
  await mongoose.connection.close();
});

beforeEach(async () => {
  // Clear persons collection before each test
  await Person.deleteMany({});
});

describe('PersonService', () => {
  const samplePersonData = {
    name: 'John',
    lname: 'Doe',
    gender: 'Male',
    country_id: null, // Will be set in beforeAll
    date_of_birth: new Date('1990-01-01'),
    ifid: 'TEST123',
    email: 'john.doe@example.com'
  };

  beforeEach(() => {
    samplePersonData.country_id = global.testCountryId;
  });

  describe('checkDuplicate', () => {
    test('should return null when no duplicate exists', async () => {
      const result = await personService.checkDuplicate(samplePersonData);
      expect(result).toBeNull();
    });

    test('should find duplicate by IFId (priority 1)', async () => {
      // Create a person with same IFId but different email
      const existingPerson = await Person.create({
        ...samplePersonData,
        email: 'different@example.com'
      });

      const result = await personService.checkDuplicate({
        ...samplePersonData,
        email: 'another@example.com'
      });

      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(existingPerson._id.toString());
    });

    test('should find duplicate by email when IFId is different', async () => {
      // Create a person with same email but different IFId
      const existingPerson = await Person.create({
        ...samplePersonData,
        ifid: 'DIFFERENT123'
      });

      const result = await personService.checkDuplicate({
        ...samplePersonData,
        ifid: 'ANOTHER456'
      });

      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(existingPerson._id.toString());
    });

    test('should find duplicate by composite key when email is empty', async () => {
      // Create a person without email
      const existingPerson = await Person.create({
        ...samplePersonData,
        email: ''
      });

      const result = await personService.checkDuplicate({
        ...samplePersonData,
        email: ''
      });

      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(existingPerson._id.toString());
    });
  });

  describe('createPerson', () => {
    test('should create a new person successfully', async () => {
      const result = await personService.createPerson(samplePersonData);
      
      expect(result).toBeDefined();
      expect(result.name).toBe(samplePersonData.name);
      expect(result.lname).toBe(samplePersonData.lname);
      expect(result.ifid).toBe(samplePersonData.ifid);
      expect(result.email).toBe(samplePersonData.email.toLowerCase());
      expect(result.createdAt).toBeDefined();
      expect(result.updatedAt).toBeDefined();
    });

    test('should throw error when required field is missing', async () => {
      const invalidData = { ...samplePersonData };
      delete invalidData.name;

      await expect(personService.createPerson(invalidData))
        .rejects.toThrow('Missing required fields: name');
    });
  });

  describe('updatePerson', () => {
    test('should update existing person successfully', async () => {
      // Create a person first
      const existingPerson = await Person.create(samplePersonData);
      
      const updateData = {
        ...samplePersonData,
        name: 'Jane',
        email: 'jane.doe@example.com'
      };

      const result = await personService.updatePerson(existingPerson._id, updateData);
      
      expect(result).toBeDefined();
      expect(result.name).toBe('Jane');
      expect(result.email).toBe('jane.doe@example.com');
      expect(result.updatedAt.getTime()).toBeGreaterThan(result.createdAt.getTime());
    });

    test('should throw error when person ID is not provided', async () => {
      await expect(personService.updatePerson(null, samplePersonData))
        .rejects.toThrow('Person ID is required for update');
    });

    test('should throw error when person does not exist', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      await expect(personService.updatePerson(nonExistentId, samplePersonData))
        .rejects.toThrow(`Person with ID ${nonExistentId} not found`);
    });
  });

  describe('Timestamp Management', () => {
    test('should automatically set createdAt timestamp on record creation', async () => {
      const beforeCreation = new Date();
      
      const result = await personService.createPerson(samplePersonData);
      
      const afterCreation = new Date();
      
      expect(result.createdAt).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(result.createdAt.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
    });

    test('should automatically set updatedAt timestamp on record creation', async () => {
      const beforeCreation = new Date();
      
      const result = await personService.createPerson(samplePersonData);
      
      const afterCreation = new Date();
      
      expect(result.updatedAt).toBeDefined();
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.updatedAt.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(result.updatedAt.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
    });

    test('should automatically update updatedAt timestamp on record updates', async () => {
      // Create a person first
      const existingPerson = await Person.create(samplePersonData);
      const originalUpdatedAt = existingPerson.updatedAt;
      
      // Wait a small amount to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const updateData = {
        ...samplePersonData,
        name: 'UpdatedName'
      };

      const result = await personService.updatePerson(existingPerson._id, updateData);
      
      expect(result.updatedAt).toBeDefined();
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    test('should preserve createdAt timestamp during updates', async () => {
      // Create a person first
      const existingPerson = await Person.create(samplePersonData);
      const originalCreatedAt = existingPerson.createdAt;
      
      // Wait a small amount to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const updateData = {
        ...samplePersonData,
        name: 'UpdatedName'
      };

      const result = await personService.updatePerson(existingPerson._id, updateData);
      
      expect(result.createdAt).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.createdAt.getTime()).toBe(originalCreatedAt.getTime());
    });

    test('should have different createdAt and updatedAt after update', async () => {
      // Create a person first
      const existingPerson = await Person.create(samplePersonData);
      
      // Wait a small amount to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const updateData = {
        ...samplePersonData,
        name: 'UpdatedName'
      };

      const result = await personService.updatePerson(existingPerson._id, updateData);
      
      expect(result.createdAt).toBeDefined();
      expect(result.updatedAt).toBeDefined();
      expect(result.updatedAt.getTime()).toBeGreaterThan(result.createdAt.getTime());
    });
  });
});