const xmlParserService = require('../services/xmlParser');
const countryService = require('../services/countryService');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./setup');
const Country = require('../models/Country');

describe('XML Parser Service', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    
    // Seed test countries
    await Country.create([
      { name: 'United States', code: 'USA', iso_code: 'USA' },
      { name: 'Japan', code: 'JPN', iso_code: 'JPN' },
      { name: 'Great Britain', code: 'GBR', iso_code: 'GBR' }
    ]);
    
    // Clear country service cache
    countryService.clearCache();
  });

  describe('parseXMLFile', () => {
    test('should parse valid XML buffer', async () => {
      const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
        <OdfBody>
          <Competition>
            <Result>
              <Competitor>
                <Composition>
                  <Athlete Code="1961406">
                    <Description 
                      GivenName="Hideki" 
                      FamilyName="Matsuyama" 
                      Gender="M" 
                      Organisation="JPN" 
                      BirthDate="1992-02-25" 
                      IFId="13562" 
                    />
                  </Athlete>
                </Composition>
              </Competitor>
            </Result>
          </Competition>
        </OdfBody>`;
      
      const buffer = Buffer.from(xmlContent, 'utf8');
      const result = await xmlParserService.parseXMLFile(buffer);
      
      expect(result).toBeDefined();
      expect(result.OdfBody).toBeDefined();
      expect(result.OdfBody.Competition).toBeDefined();
    });

    test('should throw error for empty buffer', async () => {
      const buffer = Buffer.alloc(0);
      
      await expect(xmlParserService.parseXMLFile(buffer))
        .rejects.toThrow('Empty or invalid file buffer provided');
    });

    test('should throw error for malformed XML', async () => {
      const malformedXML = '<root><tag attr="unclosed value>content</tag></root>'; // Unclosed attribute quote
      const buffer = Buffer.from(malformedXML, 'utf8');
      
      await expect(xmlParserService.parseXMLFile(buffer))
        .rejects.toThrow('XML parsing failed');
    });
  });

  describe('extractPersonData', () => {
    test('should extract athlete data from valid XML object', () => {
      const xmlObject = {
        OdfBody: {
          Competition: {
            Result: {
              Competitor: {
                Composition: {
                  Athlete: {
                    Code: "1961406",
                    Description: {
                      GivenName: "Hideki",
                      FamilyName: "Matsuyama",
                      Gender: "M",
                      Organisation: "JPN",
                      BirthDate: "1992-02-25",
                      IFId: "13562"
                    }
                  }
                }
              }
            }
          }
        }
      };

      const result = xmlParserService.extractPersonData(xmlObject);
      
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        GivenName: "Hideki",
        FamilyName: "Matsuyama",
        Gender: "M",
        Organisation: "JPN",
        BirthDate: "1992-02-25",
        IFId: "13562"
      });
    });

    test('should handle multiple athletes', () => {
      const xmlObject = {
        OdfBody: {
          Competition: {
            Result: {
              Competitor: [
                {
                  Composition: {
                    Athlete: {
                      Description: {
                        GivenName: "Hideki",
                        FamilyName: "Matsuyama",
                        Gender: "M",
                        Organisation: "JPN",
                        BirthDate: "1992-02-25",
                        IFId: "13562"
                      }
                    }
                  }
                },
                {
                  Composition: {
                    Athlete: {
                      Description: {
                        GivenName: "Tiger",
                        FamilyName: "Woods",
                        Gender: "M",
                        Organisation: "USA",
                        BirthDate: "1975-12-30",
                        IFId: "12345"
                      }
                    }
                  }
                }
              ]
            }
          }
        }
      };

      const result = xmlParserService.extractPersonData(xmlObject);
      
      expect(result).toHaveLength(2);
      expect(result[0].GivenName).toBe("Hideki");
      expect(result[1].GivenName).toBe("Tiger");
    });

    test('should throw error for invalid XML structure', () => {
      const invalidXmlObject = { InvalidRoot: {} };
      
      expect(() => xmlParserService.extractPersonData(invalidXmlObject))
        .toThrow('Invalid XML structure: OdfBody element not found');
    });
  });

  describe('mapXMLToSchema', () => {
    test('should map valid athlete description to person schema', async () => {
      const athleteDescription = {
        GivenName: "Hideki",
        FamilyName: "Matsuyama",
        Gender: "M",
        Organisation: "JPN",
        BirthDate: "1992-02-25",
        IFId: "13562"
      };

      const result = await xmlParserService.mapXMLToSchema(athleteDescription);
      
      expect(result.name).toBe("Hideki");
      expect(result.lname).toBe("Matsuyama");
      expect(result.gender).toBe("Male");
      expect(result.country_id).toBeDefined();
      expect(result.date_of_birth).toBeInstanceOf(Date);
      expect(result.ifid).toBe("13562");
      expect(result.email).toBe("");
    });

    test('should convert gender M to Male', async () => {
      const athleteDescription = {
        GivenName: "Test",
        FamilyName: "User",
        Gender: "M",
        Organisation: "USA",
        BirthDate: "1990-01-01",
        IFId: "12345"
      };

      const result = await xmlParserService.mapXMLToSchema(athleteDescription);
      expect(result.gender).toBe("Male");
    });

    test('should convert gender F to Female', async () => {
      const athleteDescription = {
        GivenName: "Test",
        FamilyName: "User",
        Gender: "F",
        Organisation: "USA",
        BirthDate: "1990-01-01",
        IFId: "12345"
      };

      const result = await xmlParserService.mapXMLToSchema(athleteDescription);
      expect(result.gender).toBe("Female");
    });

    test('should throw error for missing required fields', async () => {
      const incompleteDescription = {
        GivenName: "Test"
        // Missing other required fields
      };

      await expect(xmlParserService.mapXMLToSchema(incompleteDescription))
        .rejects.toThrow('Missing required field: FamilyName');
    });

    test('should throw error for invalid gender', async () => {
      const athleteDescription = {
        GivenName: "Test",
        FamilyName: "User",
        Gender: "X", // Invalid gender
        Organisation: "USA",
        BirthDate: "1990-01-01",
        IFId: "12345"
      };

      await expect(xmlParserService.mapXMLToSchema(athleteDescription))
        .rejects.toThrow('Invalid gender value: X');
    });

    test('should throw error for invalid country code', async () => {
      const athleteDescription = {
        GivenName: "Test",
        FamilyName: "User",
        Gender: "M",
        Organisation: "INVALID", // Non-existent country
        BirthDate: "1990-01-01",
        IFId: "12345"
      };

      await expect(xmlParserService.mapXMLToSchema(athleteDescription))
        .rejects.toThrow('Country resolution failed');
    });
  });

  describe('convertGender', () => {
    test('should convert M to Male', () => {
      expect(xmlParserService.convertGender('M')).toBe('Male');
    });

    test('should convert F to Female', () => {
      expect(xmlParserService.convertGender('F')).toBe('Female');
    });

    test('should handle case insensitive input', () => {
      expect(xmlParserService.convertGender('m')).toBe('Male');
      expect(xmlParserService.convertGender('f')).toBe('Female');
    });

    test('should throw error for invalid gender', () => {
      expect(() => xmlParserService.convertGender('X'))
        .toThrow('Invalid gender value: X');
    });
  });

  describe('convertDate', () => {
    test('should convert valid date string to Date object', () => {
      const result = xmlParserService.convertDate('1992-02-25');
      expect(result).toBeInstanceOf(Date);
      expect(result.getFullYear()).toBe(1992);
      expect(result.getMonth()).toBe(1); // 0-indexed
      expect(result.getDate()).toBe(25);
    });

    test('should throw error for invalid date', () => {
      expect(() => xmlParserService.convertDate('invalid-date'))
        .toThrow('Invalid date format: invalid-date');
    });

    test('should throw error for empty date', () => {
      expect(() => xmlParserService.convertDate(''))
        .toThrow('Date field is required');
    });
  });

  describe('processXMLFile', () => {
    test('should process complete XML file end-to-end', async () => {
      const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
        <OdfBody>
          <Competition>
            <Result>
              <Competitor>
                <Composition>
                  <Athlete Code="1961406">
                    <Description 
                      GivenName="Hideki" 
                      FamilyName="Matsuyama" 
                      Gender="M" 
                      Organisation="JPN" 
                      BirthDate="1992-02-25" 
                      IFId="13562" 
                    />
                  </Athlete>
                </Composition>
              </Competitor>
            </Result>
          </Competition>
        </OdfBody>`;
      
      const buffer = Buffer.from(xmlContent, 'utf8');
      const result = await xmlParserService.processXMLFile(buffer);
      
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Hideki");
      expect(result[0].lname).toBe("Matsuyama");
      expect(result[0].gender).toBe("Male");
      expect(result[0].country_id).toBeDefined();
      expect(result[0].date_of_birth).toBeInstanceOf(Date);
      expect(result[0].ifid).toBe("13562");
      expect(result[0].email).toBe("");
    });
  });
});