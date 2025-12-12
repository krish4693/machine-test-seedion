# Test Scenarios for Duplicate Detection

This directory contains comprehensive test scenarios for the XML Person Uploader duplicate detection functionality.

## Files Overview

### XML Test Data Files
- **`sample-athlete.xml`** - Single athlete XML for basic testing
- **`sample-athletes.xml`** - Multiple athletes XML for batch testing
- **`duplicate-scenarios.xml`** - XML scenarios for duplicate detection testing
- **`email-duplicate-scenarios.xml`** - Email-based duplicate detection scenarios
- **`edge-case-scenarios.xml`** - Edge cases and special character scenarios

### Test Configuration Files
- **`demo-duplicate-scenarios.json`** - Demo scenarios for client presentation
- **`README.md`** - This documentation file

### Test Suite Files
- **`../duplicateDetectionScenarios.test.js`** - Comprehensive test suite with 20 scenarios

## Test Scenarios Coverage

### Priority 1: IFId-based Duplicate Detection (Requirements 3.4)
1. **Scenario 1**: Detect duplicate by IFId with different names and emails
2. **Scenario 2**: Detect duplicate by IFId with whitespace trimming
3. **Scenario 3**: Should NOT detect duplicate with different IFId

### Priority 2: Email-based Duplicate Detection (Requirements 3.2)
4. **Scenario 4**: Detect duplicate by email when IFIds are different
5. **Scenario 5**: Detect duplicate by email with case insensitivity
6. **Scenario 6**: Detect duplicate by email with whitespace trimming
7. **Scenario 7**: Should NOT detect duplicate when emails are different

### Priority 3: Composite Key Duplicate Detection (Requirements 3.3)
8. **Scenario 8**: Detect duplicate by composite key when email is empty
9. **Scenario 9**: Detect duplicate by composite key with name case sensitivity
10. **Scenario 10**: Should NOT detect duplicate when composite key differs by name
11. **Scenario 11**: Should NOT detect duplicate when composite key differs by lname
12. **Scenario 12**: Should NOT detect duplicate when composite key differs by ifid

### Edge Cases and Special Scenarios
13. **Scenario 13**: Handle special characters in names correctly
14. **Scenario 14**: Handle very long names correctly
15. **Scenario 15**: Handle single character names correctly
16. **Scenario 16**: Handle IFId with special characters correctly
17. **Scenario 17**: Handle numeric characters in names correctly

### Priority Order Validation
18. **Scenario 18**: Prioritize IFId over email when both match different records
19. **Scenario 19**: Prioritize email over composite key when IFId is different

### No Duplicate Scenarios
20. **Scenario 20**: Return null when no duplicate exists

## Running the Tests

### Run All Duplicate Detection Tests
```bash
npm test -- --testPathPattern=duplicateDetectionScenarios.test.js
```

### Run Specific Test Scenario
```bash
npm test -- --testPathPattern=duplicateDetectionScenarios.test.js --testNamePattern="Scenario 1"
```

### Run Tests with Verbose Output
```bash
npm test -- --testPathPattern=duplicateDetectionScenarios.test.js --verbose
```

## Test Data Structure

### XML Structure Expected
```xml
<?xml version="1.0" encoding="UTF-8"?>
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
              Email="hideki@golf.com"
            />
          </Athlete>
        </Composition>
      </Competitor>
    </Result>
  </Competition>
</OdfBody>
```

### Field Mapping
| XML Attribute | MongoDB Field | Notes |
|--------------|---------------|-------|
| GivenName | name | Required |
| FamilyName | lname | Required |
| Gender | gender | M→Male, F→Female |
| Organisation | country_id | Country code resolved to ObjectId |
| BirthDate | date_of_birth | ISO date format |
| IFId | ifid | Unique athlete identifier |
| Email | email | Optional, case insensitive |

## Duplicate Detection Priority Order

The system follows this priority order for duplicate detection:

1. **IFId** (Primary unique identifier)
2. **Email** (When available and non-empty)
3. **Composite Key** (name + lname + ifid)

## Requirements Validation

Each test scenario validates specific requirements:

- **Requirements 3.1**: Person data extraction from XML
- **Requirements 3.2**: Email-based duplicate detection
- **Requirements 3.3**: Composite key duplicate detection
- **Requirements 3.4**: IFId priority in duplicate detection
- **Requirements 3.5**: Duplicate response format
- **Requirements 3.6**: No duplicate handling

## Demo Scenarios

The `demo-duplicate-scenarios.json` file contains 8 carefully crafted scenarios for client demonstrations:

1. IFId Priority demonstration
2. Email Priority demonstration
3. Composite Key demonstration
4. Case Insensitive Email
5. Whitespace Handling
6. No Duplicate scenario
7. Special Characters handling
8. Priority Order validation

## Usage for Client Presentation

1. **Setup**: Ensure MongoDB is running and seeded with countries
2. **Demo**: Use scenarios from `demo-duplicate-scenarios.json`
3. **Validation**: Run corresponding test scenarios to verify behavior
4. **Documentation**: Reference this README for technical details

## Test Environment Requirements

- MongoDB test database
- Node.js with Jest testing framework
- Sample countries seeded in database
- Environment variables configured for test database connection

## Troubleshooting

### Common Issues
1. **Database Connection**: Ensure MongoDB test URI is correctly configured
2. **Country References**: Verify test countries are seeded before running tests
3. **Test Isolation**: Each test clears the persons collection before execution
4. **Async Operations**: All database operations use proper async/await patterns

### Debug Mode
Add `console.log` statements in the personService to trace duplicate detection logic:
```javascript
console.log('🔍 Starting duplicate check with priority order: IFId > Email > Composite key');
```

This comprehensive test suite ensures the duplicate detection functionality works correctly across all specified requirements and edge cases.