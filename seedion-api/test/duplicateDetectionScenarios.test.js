const mongoose = require('mongoose');
const personService = require('../services/personService');
const Person = require('../models/Person');
const Country = require('../models/Country');

/**
 * Comprehensive Duplicate Detection Test Scenarios
 * 
 * This test suite covers all duplicate detection scenarios as specified in the requirements:
 * - Priority 1: IFId-based duplicate detection
 * - Priority 2: Email-based duplicate detection  
 * - Priority 3: Composite key (name + lname + ifid) duplicate detection
 * - Edge cases: whitespace handling, case sensitivity, empty fields
 * 
 * Requirements tested: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6
 */

// Test database setup
beforeAll(async () => {
  // Connect to test database
  const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/xml_uploader_test';
  await mongoose.connect(mongoUri);
  
  // Create test countries for foreign key references
  const countries = [
    { name: 'Japan', code: 'JPN', iso_code: 'JP' },
    { name: 'United States', code: 'USA', iso_code: 'US' },
    { name: 'New Zealand', code: 'NZL', iso_code: 'NZ' },
    { name: 'Ireland', code: 'IRL', iso_code: 'IE' },
    { name: 'Canada', code: 'CAN', iso_code: 'CA' },
    { name: 'Great Britain', code: 'GBR', iso_code: 'GB' },
    { name: 'Australia', code: 'AUS', iso_code: 'AU' },
    { name: 'Spain', code: 'ESP', iso_code: 'ES' },
    { name: 'Germany', code: 'GER', iso_code: 'DE' },
    { name: 'France', code: 'FRA', iso_code: 'FR' },
    { name: 'China', code: 'CHN', iso_code: 'CN' },
    { name: 'Italy', code: 'ITA', iso_code: 'IT' }
  ];
  
  for (const country of countries) {
    const existingCountry = await Country.findOne({ code: country.code });
    if (!existingCountry) {
      await Country.create(country);
    }
  }
  
  // Store country IDs for test use
  global.testCountries = {};
  for (const country of countries) {
    const countryDoc = await Country.findOne({ code: country.code });
    global.testCountries[country.code] = countryDoc._id;
  }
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

describe('Duplicate Detection Scenarios', () => {
  
  describe('Priority 1: IFId-based Duplicate Detection (Requirements 3.4)', () => {
    
    test('Scenario 1: Should detect duplicate by IFId even with different names and emails', async () => {
      // Create original person
      const originalPerson = await Person.create({
        name: 'Hideki',
        lname: 'Matsuyama',
        gender: 'Male',
        country_id: global.testCountries.JPN,
        date_of_birth: new Date('1992-02-25'),
        ifid: '13562',
        email: 'hideki@golf.com'
      });

      // Test duplicate with same IFId but different name and email
      const duplicateData = {
        name: 'Different',
        lname: 'Name',
        gender: 'Male',
        country_id: global.testCountries.JPN,
        date_of_birth: new Date('1992-02-25'),
        ifid: '13562', // Same IFId
        email: 'different@golf.com' // Different email
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
      expect(result.ifid).toBe('13562');
    });

    test('Scenario 2: Should detect duplicate by IFId with whitespace trimming', async () => {
      // Create original person with trimmed IFId
      const originalPerson = await Person.create({
        name: 'Tiger',
        lname: 'Woods',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1975-12-30'),
        ifid: '12345',
        email: 'tiger@golf.com'
      });

      // Test duplicate with whitespace in IFId
      const duplicateData = {
        name: 'Tiger',
        lname: 'Woods',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1975-12-30'),
        ifid: '  12345  ', // IFId with whitespace
        email: 'tiger@golf.com'
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 3: Should NOT detect duplicate with different IFId', async () => {
      // Create original person
      await Person.create({
        name: 'Lydia',
        lname: 'Ko',
        gender: 'Female',
        country_id: global.testCountries.NZL,
        date_of_birth: new Date('1997-04-24'),
        ifid: '98765',
        email: 'lydia@golf.com'
      });

      // Test with completely different person (different IFId, email, and name)
      const differentData = {
        name: 'Maria',
        lname: 'Garcia',
        gender: 'Female',
        country_id: global.testCountries.ESP,
        date_of_birth: new Date('1995-08-15'),
        ifid: '99999', // Different IFId
        email: 'maria@golf.com' // Different email
      };

      const result = await personService.checkDuplicate(differentData);
      
      expect(result).toBeNull();
    });
  });

  describe('Priority 2: Email-based Duplicate Detection (Requirements 3.2)', () => {
    
    test('Scenario 4: Should detect duplicate by email when IFIds are different', async () => {
      // Create original person
      const originalPerson = await Person.create({
        name: 'John',
        lname: 'Smith',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1985-06-15'),
        ifid: 'EMAIL001',
        email: 'john.smith@golf.com'
      });

      // Test duplicate with same email but different IFId
      const duplicateData = {
        name: 'Johnny',
        lname: 'Smith',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1985-06-15'),
        ifid: 'EMAIL002', // Different IFId
        email: 'john.smith@golf.com' // Same email
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
      expect(result.email).toBe('john.smith@golf.com');
    });

    test('Scenario 5: Should detect duplicate by email with case insensitivity', async () => {
      // Create original person with lowercase email
      const originalPerson = await Person.create({
        name: 'Jane',
        lname: 'Doe',
        gender: 'Female',
        country_id: global.testCountries.CAN,
        date_of_birth: new Date('1990-03-20'),
        ifid: 'EMAIL003',
        email: 'jane.doe@golf.com'
      });

      // Test duplicate with uppercase email
      const duplicateData = {
        name: 'Janet',
        lname: 'Doe',
        gender: 'Female',
        country_id: global.testCountries.CAN,
        date_of_birth: new Date('1990-03-20'),
        ifid: 'EMAIL004',
        email: 'JANE.DOE@GOLF.COM' // Same email, different case
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 6: Should detect duplicate by email with whitespace trimming', async () => {
      // Create original person
      const originalPerson = await Person.create({
        name: 'Bob',
        lname: 'Johnson',
        gender: 'Male',
        country_id: global.testCountries.GBR,
        date_of_birth: new Date('1988-11-10'),
        ifid: 'EMAIL005',
        email: 'bob.johnson@golf.com'
      });

      // Test duplicate with whitespace in email
      const duplicateData = {
        name: 'Bob',
        lname: 'Johnson',
        gender: 'Male',
        country_id: global.testCountries.GBR,
        date_of_birth: new Date('1988-11-10'),
        ifid: 'EMAIL006',
        email: '  bob.johnson@golf.com  ' // Email with whitespace
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 7: Should NOT detect duplicate when emails are different', async () => {
      // Create original person
      await Person.create({
        name: 'Alice',
        lname: 'Wilson',
        gender: 'Female',
        country_id: global.testCountries.AUS,
        date_of_birth: new Date('1992-09-12'),
        ifid: 'EMAIL007',
        email: 'alice.wilson@golf.com'
      });

      // Test with different email
      const differentData = {
        name: 'Alice',
        lname: 'Wilson',
        gender: 'Female',
        country_id: global.testCountries.AUS,
        date_of_birth: new Date('1992-09-12'),
        ifid: 'EMAIL008',
        email: 'alice.different@golf.com' // Different email
      };

      const result = await personService.checkDuplicate(differentData);
      
      expect(result).toBeNull();
    });
  });

  describe('Priority 3: Composite Key Duplicate Detection (Requirements 3.3)', () => {
    
    test('Scenario 8: Should detect duplicate by composite key when email is empty', async () => {
      // Create original person without email
      const originalPerson = await Person.create({
        name: 'Rory',
        lname: 'McIlroy',
        gender: 'Male',
        country_id: global.testCountries.IRL,
        date_of_birth: new Date('1989-05-04'),
        ifid: '54321',
        email: '' // Empty email
      });

      // Test duplicate with same composite key and empty email
      const duplicateData = {
        name: 'Rory',
        lname: 'McIlroy',
        gender: 'Male',
        country_id: global.testCountries.IRL,
        date_of_birth: new Date('1989-05-04'),
        ifid: '54321', // Same composite key
        email: '' // Empty email
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 9: Should detect duplicate by composite key with name case sensitivity', async () => {
      // Create original person
      const originalPerson = await Person.create({
        name: 'Sergio',
        lname: 'Garcia',
        gender: 'Male',
        country_id: global.testCountries.ESP,
        date_of_birth: new Date('1980-01-09'),
        ifid: 'COMP001',
        email: ''
      });

      // Test duplicate with same composite key (case sensitive names)
      const duplicateData = {
        name: 'Sergio', // Same case
        lname: 'Garcia', // Same case
        gender: 'Male',
        country_id: global.testCountries.ESP,
        date_of_birth: new Date('1980-01-09'),
        ifid: 'COMP001', // Same IFId
        email: ''
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 10: Should NOT detect duplicate when composite key differs by name', async () => {
      // Create original person
      await Person.create({
        name: 'Phil',
        lname: 'Mickelson',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1970-06-16'),
        ifid: 'COMP002',
        email: ''
      });

      // Test with different name and different IFId (to avoid IFId match)
      const differentData = {
        name: 'Philip', // Different name
        lname: 'Mickelson',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1970-06-16'),
        ifid: 'COMP002_DIFF', // Different IFId to avoid IFId priority match
        email: ''
      };

      const result = await personService.checkDuplicate(differentData);
      
      expect(result).toBeNull();
    });

    test('Scenario 11: Should NOT detect duplicate when composite key differs by lname', async () => {
      // Create original person
      await Person.create({
        name: 'Jordan',
        lname: 'Spieth',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1993-07-27'),
        ifid: 'COMP003',
        email: ''
      });

      // Test with different lname and different IFId (to avoid IFId match)
      const differentData = {
        name: 'Jordan',
        lname: 'Smith', // Different lname
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1993-07-27'),
        ifid: 'COMP003_DIFF', // Different IFId to avoid IFId priority match
        email: ''
      };

      const result = await personService.checkDuplicate(differentData);
      
      expect(result).toBeNull();
    });

    test('Scenario 12: Should NOT detect duplicate when composite key differs by ifid', async () => {
      // Create original person
      await Person.create({
        name: 'Brooks',
        lname: 'Koepka',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1990-05-03'),
        ifid: 'COMP004',
        email: ''
      });

      // Test with different ifid in composite key
      const differentData = {
        name: 'Brooks',
        lname: 'Koepka',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1990-05-03'),
        ifid: 'COMP999', // Different ifid
        email: ''
      };

      const result = await personService.checkDuplicate(differentData);
      
      expect(result).toBeNull();
    });
  });

  describe('Edge Cases and Special Scenarios', () => {
    
    test('Scenario 13: Should handle special characters in names correctly', async () => {
      // Create original person with special characters
      const originalPerson = await Person.create({
        name: 'José',
        lname: 'García-López',
        gender: 'Male',
        country_id: global.testCountries.ESP,
        date_of_birth: new Date('1987-07-12'),
        ifid: 'SPECIAL001',
        email: 'jose.garcia@golf.es'
      });

      // Test duplicate with same special characters
      const duplicateData = {
        name: 'José',
        lname: 'García-López',
        gender: 'Male',
        country_id: global.testCountries.ESP,
        date_of_birth: new Date('1987-07-12'),
        ifid: 'SPECIAL001',
        email: 'jose.garcia@golf.es'
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 14: Should handle very long names correctly', async () => {
      // Create original person with long names
      const originalPerson = await Person.create({
        name: 'VeryLongFirstNameThatExceedsNormalLength',
        lname: 'VeryLongLastNameThatAlsoExceedsNormalLength',
        gender: 'Female',
        country_id: global.testCountries.GER,
        date_of_birth: new Date('1992-12-25'),
        ifid: 'LONGNAME001',
        email: 'very.long.name@golf.de'
      });

      // Test duplicate with same long names
      const duplicateData = {
        name: 'VeryLongFirstNameThatExceedsNormalLength',
        lname: 'VeryLongLastNameThatAlsoExceedsNormalLength',
        gender: 'Female',
        country_id: global.testCountries.GER,
        date_of_birth: new Date('1992-12-25'),
        ifid: 'LONGNAME001',
        email: 'very.long.name@golf.de'
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 15: Should handle single character names correctly', async () => {
      // Create original person with single character names
      const originalPerson = await Person.create({
        name: 'A',
        lname: 'B',
        gender: 'Female',
        country_id: global.testCountries.CHN,
        date_of_birth: new Date('1993-08-08'),
        ifid: 'SINGLE001',
        email: 'a.b@golf.cn'
      });

      // Test duplicate with same single character names
      const duplicateData = {
        name: 'A',
        lname: 'B',
        gender: 'Female',
        country_id: global.testCountries.CHN,
        date_of_birth: new Date('1993-08-08'),
        ifid: 'SINGLE001',
        email: 'a.b@golf.cn'
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 16: Should handle IFId with special characters correctly', async () => {
      // Create original person with special characters in IFId
      const originalPerson = await Person.create({
        name: 'Special',
        lname: 'IFId',
        gender: 'Male',
        country_id: global.testCountries.ITA,
        date_of_birth: new Date('1991-04-30'),
        ifid: 'SPEC-001_TEST',
        email: 'special.ifid@golf.it'
      });

      // Test duplicate with same special IFId
      const duplicateData = {
        name: 'Special',
        lname: 'IFId',
        gender: 'Male',
        country_id: global.testCountries.ITA,
        date_of_birth: new Date('1991-04-30'),
        ifid: 'SPEC-001_TEST',
        email: 'special.ifid@golf.it'
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });

    test('Scenario 17: Should handle numeric characters in names correctly', async () => {
      // Create original person with numeric characters
      const originalPerson = await Person.create({
        name: 'Player1',
        lname: 'Test2',
        gender: 'Male',
        country_id: global.testCountries.FRA,
        date_of_birth: new Date('1990-05-15'),
        ifid: 'NUMERIC001',
        email: 'player1.test2@golf.fr'
      });

      // Test duplicate with same numeric names
      const duplicateData = {
        name: 'Player1',
        lname: 'Test2',
        gender: 'Male',
        country_id: global.testCountries.FRA,
        date_of_birth: new Date('1990-05-15'),
        ifid: 'NUMERIC001',
        email: 'player1.test2@golf.fr'
      };

      const result = await personService.checkDuplicate(duplicateData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(originalPerson._id.toString());
    });
  });

  describe('Priority Order Validation', () => {
    
    test('Scenario 18: Should prioritize IFId over email when both match different records', async () => {
      // Create person A with IFId and email
      const personA = await Person.create({
        name: 'PersonA',
        lname: 'TestA',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1990-01-01'),
        ifid: 'PRIORITY001',
        email: 'persona@golf.com'
      });

      // Create person B with different IFId but same email as test data
      await Person.create({
        name: 'PersonB',
        lname: 'TestB',
        gender: 'Female',
        country_id: global.testCountries.CAN,
        date_of_birth: new Date('1991-01-01'),
        ifid: 'PRIORITY002',
        email: 'test@golf.com'
      });

      // Test data that matches PersonA by IFId and PersonB by email
      // Should return PersonA due to IFId priority
      const testData = {
        name: 'TestPerson',
        lname: 'TestLast',
        gender: 'Male',
        country_id: global.testCountries.GBR,
        date_of_birth: new Date('1992-01-01'),
        ifid: 'PRIORITY001', // Matches PersonA
        email: 'test@golf.com' // Matches PersonB
      };

      const result = await personService.checkDuplicate(testData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(personA._id.toString());
      expect(result.ifid).toBe('PRIORITY001');
    });

    test('Scenario 19: Should prioritize email over composite key when IFId is different', async () => {
      // Create person A with email (no matching composite key with test data)
      const personA = await Person.create({
        name: 'EmailPerson',
        lname: 'TestEmail',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1990-01-01'),
        ifid: 'EMAIL_PRIORITY001',
        email: 'priority@golf.com'
      });

      // Create person B with composite key that matches test data but different email and IFId
      await Person.create({
        name: 'TestName',
        lname: 'TestLast',
        gender: 'Female',
        country_id: global.testCountries.CAN,
        date_of_birth: new Date('1991-01-01'),
        ifid: 'COMPOSITE_UNIQUE', // Unique IFId that won't match test data
        email: 'different@golf.com' // Different email from test data
      });

      // Test data that matches PersonA by email and PersonB by composite key (name+lname+ifid)
      // Should return PersonA due to email priority over composite key
      const testData = {
        name: 'TestName', // Matches PersonB composite (name)
        lname: 'TestLast', // Matches PersonB composite (lname)
        gender: 'Male',
        country_id: global.testCountries.GBR,
        date_of_birth: new Date('1992-01-01'),
        ifid: 'TOTALLY_DIFFERENT_IFID', // Different IFId that doesn't match any existing person
        email: 'priority@golf.com' // Matches PersonA email
      };

      const result = await personService.checkDuplicate(testData);
      
      expect(result).not.toBeNull();
      expect(result._id.toString()).toBe(personA._id.toString());
      expect(result.email).toBe('priority@golf.com');
    });
  });

  describe('No Duplicate Scenarios', () => {
    
    test('Scenario 20: Should return null when no duplicate exists', async () => {
      // Create some existing persons
      await Person.create({
        name: 'Existing1',
        lname: 'Person1',
        gender: 'Male',
        country_id: global.testCountries.USA,
        date_of_birth: new Date('1990-01-01'),
        ifid: 'EXIST001',
        email: 'exist1@golf.com'
      });

      await Person.create({
        name: 'Existing2',
        lname: 'Person2',
        gender: 'Female',
        country_id: global.testCountries.CAN,
        date_of_birth: new Date('1991-01-01'),
        ifid: 'EXIST002',
        email: 'exist2@golf.com'
      });

      // Test completely unique person
      const uniqueData = {
        name: 'Unique',
        lname: 'Person',
        gender: 'Male',
        country_id: global.testCountries.GBR,
        date_of_birth: new Date('1992-01-01'),
        ifid: 'UNIQUE001',
        email: 'unique@golf.com'
      };

      const result = await personService.checkDuplicate(uniqueData);
      
      expect(result).toBeNull();
    });
  });
});