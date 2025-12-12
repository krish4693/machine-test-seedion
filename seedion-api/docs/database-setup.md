# Database Setup Documentation

## Overview

This document describes the MongoDB database setup for the XML Person Uploader system, including data models, indexes, and sample data.

## Models

### Person Model (`models/Person.js`)

The Person model stores individual person records extracted from XML files.

**Schema Fields:**
- `name` (String, required) - Given name from XML
- `lname` (String, required) - Family name from XML  
- `gender` (String, required, enum: ['Male', 'Female']) - Gender from XML
- `country_id` (ObjectId, required, ref: 'Country') - Reference to Country document
- `date_of_birth` (Date, required) - Birth date from XML
- `ifid` (String, required) - International Federation ID from XML
- `email` (String, default: '') - Optional email for duplicate detection
- `createdAt` (Date, auto) - Timestamp when record was created
- `updatedAt` (Date, auto) - Timestamp when record was last updated

**Indexes:**
- `email_1` - For email-based duplicate detection
- `name_1_lname_1_ifid_1` - For composite key duplicate detection
- `ifid_1` - For IFId-based duplicate detection

### Country Model (`models/Country.js`)

The Country model stores country reference data for resolving country codes.

**Schema Fields:**
- `name` (String, required) - Full country name
- `code` (String, required, unique) - Country code (e.g., 'USA', 'JPN')
- `iso_code` (String, required, unique) - ISO country code
- `createdAt` (Date, auto) - Timestamp when record was created
- `updatedAt` (Date, auto) - Timestamp when record was last updated

**Indexes:**
- `code_1` (unique) - For country code lookups
- `iso_code_1` (unique) - For ISO code lookups

## Database Connection

The database connection is configured in `server.js` using Mongoose:

```javascript
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/xml_uploader_db';
await mongoose.connect(mongoURI);
```

## Sample Data

### Countries

The system includes 20 sample countries for testing:

- United States (USA)
- Japan (JPN)
- United Kingdom (GBR)
- Australia (AUS)
- Canada (CAN)
- Germany (GER)
- France (FRA)
- Spain (ESP)
- Italy (ITA)
- South Korea (KOR)
- China (CHN)
- Brazil (BRA)
- Mexico (MEX)
- Argentina (ARG)
- South Africa (RSA)
- New Zealand (NZL)
- Sweden (SWE)
- Norway (NOR)
- Denmark (DEN)
- Netherlands (NED)

## Scripts

### Seed Countries
```bash
npm run seed:countries
```
Populates the database with sample country data.

### Create Indexes
```bash
npm run create:indexes
```
Ensures all required indexes are created in the database.

### Validate Setup
```bash
npm run validate:setup
```
Validates that the database setup is correct and all components are working.

## Testing

The database models are tested in `test/models.test.js` with the following test cases:

**Person Model Tests:**
- Create person with all required fields
- Create person without email (default empty string)
- Validation failure for missing required fields
- Validation failure for invalid gender

**Country Model Tests:**
- Find countries by code
- Find countries by ISO code

## Requirements Compliance

This implementation satisfies the following requirements:

- **8.1**: Person data stored with consistent schema structure
- **8.2**: Appropriate data types preserved (strings, dates, ObjectId references)
- **8.4**: createdAt timestamp set on record creation
- **8.5**: updatedAt timestamp updated on record modification

## Duplicate Detection Strategy

The database supports three types of duplicate detection:

1. **Email-based**: Using the `email` field index
2. **Composite key**: Using the `name + lname + ifid` compound index
3. **IFId priority**: Using the `ifid` field index as primary identifier

This multi-layered approach ensures efficient duplicate detection regardless of the available data fields.