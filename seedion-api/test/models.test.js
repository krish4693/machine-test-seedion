const mongoose = require('mongoose');
const Person = require('../models/Person');
const Country = require('../models/Country');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./setup');

describe('Database Models', () => {
  beforeAll(async () => {
    await connectTestDB();
    
    // Seed test countries
    const testCountries = [
      { name: 'United States', code: 'USA', iso_code: 'USA' },
      { name: 'Japan', code: 'JPN', iso_code: 'JPN' }
    ];
    
    await Country.deleteMany({});
    await Country.insertMany(testCountries);
  });

  afterAll(async () => {
    await clearTestDB();
    await disconnectTestDB();
  });

  beforeEach(async () => {
    // Clean up test data but keep countries
    await Person.deleteMany({});
  });

  describe('Person Model', () => {
    test('should create a person with all required fields', async () => {
      // First, get a country ID
      const country = await Country.findOne({ code: 'USA' });
      expect(country).toBeTruthy();

      const personData = {
        name: 'John',
        lname: 'Doe',
        gender: 'Male',
        country_id: country._id,
        date_of_birth: new Date('1990-01-01'),
        ifid: 'TEST123',
        email: 'john.doe@example.com'
      };

      const person = new Person(personData);
      const savedPerson = await person.save();

      expect(savedPerson._id).toBeDefined();
      expect(savedPerson.name).toBe('John');
      expect(savedPerson.lname).toBe('Doe');
      expect(savedPerson.gender).toBe('Male');
      expect(savedPerson.country_id).toEqual(country._id);
      expect(savedPerson.ifid).toBe('TEST123');
      expect(savedPerson.email).toBe('john.doe@example.com');
      expect(savedPerson.createdAt).toBeDefined();
      expect(savedPerson.updatedAt).toBeDefined();
    });

    test('should create a person without email (default empty string)', async () => {
      const country = await Country.findOne({ code: 'JPN' });
      
      const personData = {
        name: 'Hideki',
        lname: 'Matsuyama',
        gender: 'Male',
        country_id: country._id,
        date_of_birth: new Date('1992-02-25'),
        ifid: '13562'
      };

      const person = new Person(personData);
      const savedPerson = await person.save();

      expect(savedPerson.email).toBe('');
    });

    test('should fail validation for missing required fields', async () => {
      const person = new Person({
        name: 'John'
        // Missing other required fields
      });

      await expect(person.save()).rejects.toThrow();
    });

    test('should fail validation for invalid gender', async () => {
      const country = await Country.findOne({ code: 'USA' });
      
      const person = new Person({
        name: 'John',
        lname: 'Doe',
        gender: 'Invalid',
        country_id: country._id,
        date_of_birth: new Date('1990-01-01'),
        ifid: 'TEST123'
      });

      await expect(person.save()).rejects.toThrow();
    });
  });

  describe('Country Model', () => {
    test('should find countries by code', async () => {
      const usa = await Country.findOne({ code: 'USA' });
      expect(usa).toBeTruthy();
      expect(usa.name).toBe('United States');
      expect(usa.code).toBe('USA');
      expect(usa.iso_code).toBe('USA');
    });

    test('should find countries by iso_code', async () => {
      const japan = await Country.findOne({ iso_code: 'JPN' });
      expect(japan).toBeTruthy();
      expect(japan.name).toBe('Japan');
      expect(japan.code).toBe('JPN');
    });
  });
});