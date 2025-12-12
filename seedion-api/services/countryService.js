const Country = require('../models/Country');

/**
 * Country Service for resolving country codes to ObjectIds
 * Provides caching for performance optimization
 */
class CountryService {
  constructor() {
    // Simple in-memory cache for country lookups
    this.cache = new Map();
  }

  /**
   * Get country ObjectId by country code
   * @param {string} countryCode - Country code (e.g., 'USA', 'JPN', 'GBR')
   * @returns {ObjectId} Country ObjectId
   * @throws {Error} If country not found
   */
  async getCountryIdByCode(countryCode) {
    try {
      if (!countryCode) {
        throw new Error('Country code is required');
      }

      const normalizedCode = countryCode.toString().toUpperCase().trim();
      
      if (!normalizedCode) {
        throw new Error('Invalid country code provided');
      }

      // Check cache first
      if (this.cache.has(normalizedCode)) {
        return this.cache.get(normalizedCode);
      }

      // Query database - try both code and iso_code fields
      const country = await Country.findOne({
        $or: [
          { code: normalizedCode },
          { iso_code: normalizedCode }
        ]
      });

      if (!country) {
        throw new Error(`Country not found for code: ${countryCode}`);
      }

      // Cache the result for future lookups
      this.cache.set(normalizedCode, country._id);

      return country._id;
    } catch (error) {
      throw new Error(`Country resolution failed: ${error.message}`);
    }
  }

  /**
   * Clear the cache (useful for testing or when countries are updated)
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Get all countries (for debugging/testing purposes)
   * @returns {Array} Array of all countries
   */
  async getAllCountries() {
    try {
      return await Country.find({}).sort({ name: 1 });
    } catch (error) {
      throw new Error(`Failed to fetch countries: ${error.message}`);
    }
  }

  /**
   * Check if a country exists by code
   * @param {string} countryCode - Country code to check
   * @returns {boolean} True if country exists
   */
  async countryExists(countryCode) {
    try {
      const normalizedCode = countryCode.toString().toUpperCase().trim();
      const country = await Country.findOne({
        $or: [
          { code: normalizedCode },
          { iso_code: normalizedCode }
        ]
      });
      return !!country;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
const countryService = new CountryService();
module.exports = countryService;