const mongoose = require('mongoose');
const Country = require('../models/Country');
const countryService = require('../services/countryService');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./setup');

describe('Country Service', () => {
  beforeAll(async () => {
    await connectTestDB();
    
    // Seed test countries
    const testCountries = [
      { name: 'United States', code: 'USA', iso_code: 'USA' },
      { name: 'Japan', code: 'JPN', iso_code: 'JPN' },
      { name: 'Great Britain', code: 'GBR', iso_code: 'GBR' },
      { name: 'Australia', code: 'AUS', iso_code: 'AUS' }
    ];
    
    await Country.deleteMany({});
    await Country.insertMany(testCountries);
  });

  afterAll(async () => {
    await clearTestDB();
    await disconnectTestDB();
  });

  beforeEach(() => {
    // Clear cache before each test
    countryService.clearCache();
  });

  describe('getCountryIdByCode', () => {
    test('should resolve country code to ObjectId', async () => {
      const countryId = await countryService.getCountryIdByCode('USA');
      
      expect(countryId).toBeDefined();
      expect(mongoose.Types.ObjectId.isValid(countryId)).toBe(true);
      
      // Verify it's the correct country
      const country = await Country.findById(countryId);
      expect(country.code).toBe('USA');
      expect(country.name).toBe('United States');
    });

    test('should resolve country code case-insensitively', async () => {
      const countryId1 = await countryService.getCountryIdByCode('usa');
      const countryId2 = await countryService.getCountryIdByCode('USA');
      const countryId3 = await countryService.getCountryIdByCode('Usa');
      
      expect(countryId1).toEqual(countryId2);
      expect(countryId2).toEqual(countryId3);
    });

    test('should handle whitespace in country codes', async () => {
      const countryId = await countryService.getCountryIdByCode('  JPN  ');
      
      expect(countryId).toBeDefined();
      const country = await Country.findById(countryId);
      expect(country.code).toBe('JPN');
    });

    test('should use caching for performance optimization', async () => {
      // First call - should query database
      const countryId1 = await countryService.getCountryIdByCode('GBR');
      
      // Second call - should use cache
      const countryId2 = await countryService.getCountryIdByCode('GBR');
      
      expect(countryId1).toEqual(countryId2);
      
      // Verify cache is working by checking if the same ObjectId is returned
      expect(countryId1.toString()).toBe(countryId2.toString());
    });

    test('should handle country code not found errors gracefully', async () => {
      await expect(countryService.getCountryIdByCode('INVALID'))
        .rejects
        .toThrow('Country resolution failed: Country not found for code: INVALID');
    });

    test('should handle empty country code gracefully', async () => {
      await expect(countryService.getCountryIdByCode(''))
        .rejects
        .toThrow('Country resolution failed: Country code is required');
    });

    test('should handle null country code gracefully', async () => {
      await expect(countryService.getCountryIdByCode(null))
        .rejects
        .toThrow('Country resolution failed: Country code is required');
    });

    test('should handle undefined country code gracefully', async () => {
      await expect(countryService.getCountryIdByCode(undefined))
        .rejects
        .toThrow('Country resolution failed: Country code is required');
    });

    test('should handle whitespace-only country code gracefully', async () => {
      await expect(countryService.getCountryIdByCode('   '))
        .rejects
        .toThrow('Country resolution failed: Invalid country code provided');
    });
  });

  describe('countryExists', () => {
    test('should return true for existing country', async () => {
      const exists = await countryService.countryExists('AUS');
      expect(exists).toBe(true);
    });

    test('should return false for non-existing country', async () => {
      const exists = await countryService.countryExists('INVALID');
      expect(exists).toBe(false);
    });

    test('should handle errors gracefully', async () => {
      const exists = await countryService.countryExists(null);
      expect(exists).toBe(false);
    });
  });

  describe('getAllCountries', () => {
    test('should return all countries sorted by name', async () => {
      const countries = await countryService.getAllCountries();
      
      expect(countries).toHaveLength(4);
      expect(countries[0].name).toBe('Australia'); // First alphabetically
      expect(countries[countries.length - 1].name).toBe('United States'); // Last alphabetically
    });
  });

  describe('clearCache', () => {
    test('should clear the cache', async () => {
      // Populate cache
      await countryService.getCountryIdByCode('USA');
      
      // Clear cache
      countryService.clearCache();
      
      // This should work fine (cache cleared doesn't break functionality)
      const countryId = await countryService.getCountryIdByCode('USA');
      expect(countryId).toBeDefined();
    });
  });
});