# Sample XML Files for XML Person Uploader

This directory contains sample XML files for testing the XML Person Uploader application. Each file demonstrates different scenarios and use cases.

## Valid XML Files

### 1. `valid-single-athlete.xml`
- **Purpose**: Basic valid XML with a single athlete
- **Athlete**: Hideki Matsuyama (JPN, Male)
- **Use Case**: Test successful single person upload

### 2. `valid-multiple-athletes.xml`
- **Purpose**: Valid XML with multiple athletes
- **Athletes**: 
  - Hideki Matsuyama (JPN, Male)
  - Rory McIlroy (IRL, Male)
  - Nelly Korda (USA, Female)
- **Use Case**: Test batch processing of multiple athletes

### 3. `duplicate-test-athlete.xml`
- **Purpose**: Contains the same athlete as `valid-single-athlete.xml`
- **Athlete**: Hideki Matsuyama (JPN, Male)
- **Use Case**: Test duplicate detection and overwrite confirmation

### 4. `api-example-duplicate.xml`
- **Purpose**: Identical to `valid-single-athlete.xml` for API documentation examples
- **Athlete**: Hideki Matsuyama (JPN, Male)
- **Use Case**: Matches the exact example used in the API documentation

### 5. `female-athlete.xml`
- **Purpose**: Test female athlete processing
- **Athlete**: Lydia Ko (NZL, Female)
- **Use Case**: Verify gender field mapping (F → Female)

### 6. `different-countries.xml`
- **Purpose**: Test various country codes
- **Athletes**: 
  - Jon Rahm (ESP, Male)
  - Dustin Johnson (USA, Male)
  - Tommy Fleetwood (GBR, Male)
  - Adam Scott (AUS, Male)
- **Use Case**: Test country code resolution to ObjectIds

### 7. `special-characters.xml`
- **Purpose**: Test handling of special characters and international names
- **Athletes**: 
  - José María Olazábal (ESP, Male) - Spanish accents
  - Søren Kjeldsen (DEN, Male) - Danish characters
  - Ai Miyazato (JPN, Female) - Japanese name
- **Use Case**: Verify UTF-8 encoding and special character handling

## Error Testing Files

### 8. `minimal-valid.xml`
- **Purpose**: Minimal valid XML with basic required fields
- **Athlete**: Min Test (USA, Female)
- **Use Case**: Test minimal data requirements

### 9. `large-batch.xml`
- **Purpose**: Test processing of larger batches
- **Athletes**: 10 athletes from different countries
- **Use Case**: Performance testing and batch processing validation

## Error Testing Files

### 10. `malformed-xml.xml`
- **Purpose**: Test XML parsing error handling
- **Issue**: Missing closing tag for Competition element
- **Expected**: 400 error response with XML parsing error

### 11. `missing-required-fields.xml`
- **Purpose**: Test handling of missing required fields
- **Issue**: Missing FamilyName and IFId attributes
- **Expected**: Graceful handling with default values or validation error

### 12. `empty-structure.xml`
- **Purpose**: Test handling of empty XML structure
- **Issue**: No athlete elements present
- **Expected**: Graceful handling of empty data

### 13. `invalid-date-format.xml`
- **Purpose**: Test date parsing error handling
- **Issue**: BirthDate in wrong format ("December 30, 1975" instead of "1975-12-30")
- **Expected**: Date parsing error or conversion to valid format

### 14. `unknown-country-code.xml`
- **Purpose**: Test handling of unknown country codes
- **Issue**: Organisation="XYZ" (non-existent country code)
- **Expected**: Error handling for country resolution failure

## XML Structure

All valid XML files follow this structure:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<OdfBody>
  <Competition>
    <Result>
      <Competitor>
        <Composition>
          <Athlete Code="[unique_code]">
            <Description 
              GivenName="[first_name]" 
              FamilyName="[last_name]" 
              Gender="[M|F]" 
              Organisation="[country_code]" 
              BirthDate="[YYYY-MM-DD]" 
              IFId="[unique_id]" 
            />
          </Athlete>
        </Composition>
      </Competitor>
    </Result>
  </Competition>
</OdfBody>
```

## Field Mapping

| XML Attribute | MongoDB Field | Notes |
|--------------|---------------|-------|
| GivenName | name | Required |
| FamilyName | lname | Required |
| Gender | gender | M→Male, F→Female |
| Organisation | country_id | Country code → ObjectId |
| BirthDate | date_of_birth | ISO date format |
| IFId | ifid | Unique athlete identifier |

## Testing Scenarios

### 15. `not-xml-file.txt`
- **Purpose**: Test file type validation
- **Issue**: Not an XML file (plain text)
- **Expected**: File type validation error before upload

## Testing Scenarios

### Duplicate Detection Tests
1. Upload `valid-single-athlete.xml` first
2. Upload `duplicate-test-athlete.xml` or `api-example-duplicate.xml` second
3. Verify duplicate detection modal appears
4. Test both "Yes → Rewrite" and "No → Cancel" options

### Error Handling Tests
1. Upload each error testing file
2. Verify appropriate error messages
3. Confirm application doesn't crash

### Country Resolution Tests
1. Upload `different-countries.xml`
2. Verify all country codes resolve correctly
3. Check that country_id fields contain valid ObjectIds

### Character Encoding Tests
1. Upload `special-characters.xml`
2. Verify special characters display correctly
3. Confirm UTF-8 encoding preservation

## Demo Preparation

### Professional Client Demo Package
A complete demo package is available in the `/demo/` subdirectory with:
- **Curated demo files** in optimal sequence for client presentation
- **Demo script** with talking points and timing
- **Quick reference card** for presenters
- **Client presentation summary** for business stakeholders
- **Technical specifications** for technical audiences
- **Demo checklist** to ensure smooth presentation

### Demo File Sequence (Professional)
Use the files in `/demo/` folder for client presentations:
1. `demo-athlete-1.xml` - Show successful upload
2. `demo-athlete-1-duplicate.xml` - Demonstrate duplicate detection
3. `demo-multiple-athletes.xml` - Show batch processing
4. `demo-malformed.xml` - Demonstrate error handling
5. `demo-international-athletes.xml` - Show UTF-8 support

### Testing Sequence (Development)
For development and testing, use this sequence:
1. `valid-single-athlete.xml` - Show successful upload
2. `duplicate-test-athlete.xml` - Demonstrate duplicate detection
3. `female-athlete.xml` - Show gender field handling
4. `malformed-xml.xml` - Demonstrate error handling
5. `different-countries.xml` - Show multiple country processing

## Notes

- All sample data uses fictional or public figure names for demonstration
- IFId values are sequential starting from 13562
- Athlete Code values are sequential starting from 1961406
- Birth dates are realistic for professional golfers
- Country codes follow ISO 3166-1 alpha-3 standard where applicable