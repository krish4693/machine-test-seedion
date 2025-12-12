# XML Person Uploader - Technical Specifications

## System Overview

The XML Person Uploader is a full-stack web application built with the MERN (MongoDB, Express.js, React.js, Node.js) technology stack. It processes Olympic Data Feed (ODF) XML files containing athlete information and stores the data in a MongoDB database with intelligent duplicate detection.

## Architecture Diagram

```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐    Mongoose    ┌─────────────────┐
│   React.js      │ ──────────────► │   Express.js    │ ─────────────► │   MongoDB       │
│   Frontend      │                 │   Backend       │                │   Atlas         │
│   (Port 5173)   │ ◄────────────── │   (Port 8080)   │ ◄───────────── │   (Cloud)       │
└─────────────────┘    JSON         └─────────────────┘    Documents   └─────────────────┘
```

## Technology Stack

### Frontend
- **React.js 18.2+**: Modern UI library with hooks
- **Vite 4.0+**: Fast build tool and development server
- **Axios**: HTTP client for API communication
- **CSS3**: Styling with modern features

### Backend
- **Node.js 18+**: JavaScript runtime environment
- **Express.js 4.18+**: Web application framework
- **fast-xml-parser 4.0+**: High-performance XML parsing
- **Multer 1.4+**: Middleware for file uploads
- **Mongoose 7.0+**: MongoDB object modeling

### Database
- **MongoDB Atlas**: Cloud-hosted MongoDB service
- **Indexes**: Optimized for duplicate detection queries
- **Schema Validation**: Mongoose schema enforcement

## System Requirements

### Development Environment
- **Node.js**: Version 18.0 or higher
- **npm**: Version 8.0 or higher
- **MongoDB Atlas**: Cloud database account
- **Modern Browser**: Chrome 90+, Firefox 88+, Safari 14+

### Production Environment
- **Server**: Linux/Windows server with Node.js support
- **Memory**: Minimum 512MB RAM (1GB recommended)
- **Storage**: 1GB available disk space
- **Network**: HTTPS support for production deployment

## API Specification

### Base URL
- **Development**: `http://localhost:8080/api`
- **Production**: `https://your-domain.com/api`

### Endpoints

#### POST /upload-xml
Upload and process XML file containing athlete data.

**Request:**
```http
POST /api/upload-xml
Content-Type: multipart/form-data

file: [XML file]
```

**Response - Success (201):**
```json
{
  "success": true,
  "message": "Person created successfully",
  "personId": "507f1f77bcf86cd799439011",
  "status": "created"
}
```

**Response - Duplicate Found (200):**
```json
{
  "success": false,
  "message": "Record already exists. Do you want to rewrite?",
  "status": "duplicate",
  "existingPerson": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Tiger",
    "lname": "Woods",
    "gender": "Male",
    "ifid": "DEMO001"
  },
  "newPersonData": {
    "name": "Tiger",
    "lname": "Woods",
    "gender": "Male",
    "country_id": "674dff5a5d9d664a1f613221",
    "date_of_birth": "1975-12-30",
    "ifid": "DEMO001"
  }
}
```

**Response - Error (400/500):**
```json
{
  "success": false,
  "message": "XML parsing failed: Invalid XML structure",
  "error": "Detailed error message"
}
```

#### POST /confirm-update
Confirm overwrite of existing person record.

**Request:**
```json
{
  "personId": "507f1f77bcf86cd799439011",
  "personData": {
    "name": "Tiger",
    "lname": "Woods",
    "gender": "Male",
    "country_id": "674dff5a5d9d664a1f613221",
    "date_of_birth": "1975-12-30",
    "ifid": "DEMO001"
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Person updated successfully",
  "personId": "507f1f77bcf86cd799439011",
  "status": "updated"
}
```

## Database Schema

### Person Collection
```javascript
{
  _id: ObjectId,                     // MongoDB unique identifier
  name: String (required),           // GivenName from XML
  lname: String (required),          // FamilyName from XML  
  gender: String (required),         // Gender (M→Male, F→Female)
  country_id: ObjectId (required),   // Reference to Country collection
  date_of_birth: Date (required),    // BirthDate from XML (ISO format)
  ifid: String (required),           // IFId from XML (unique identifier)
  email: String (default: ""),       // Optional email for duplicate detection
  createdAt: Date (automatic),       // Creation timestamp
  updatedAt: Date (automatic)        // Last update timestamp
}
```

### Country Collection
```javascript
{
  _id: ObjectId,                     // MongoDB unique identifier
  name: String (required),           // Full country name
  code: String (required, unique),   // ISO 3166-1 alpha-3 code
  createdAt: Date (automatic)
}
```

### Database Indexes
```javascript
// Person collection indexes for performance
db.people.createIndex({ "email": 1 })
db.people.createIndex({ "name": 1, "lname": 1, "ifid": 1 })
db.people.createIndex({ "ifid": 1 })

// Country collection indexes
db.countries.createIndex({ "code": 1 }, { unique: true })
```

## XML Processing

### Expected XML Structure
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

### Field Mapping Rules
| XML Attribute | Database Field | Validation | Transformation |
|--------------|----------------|------------|----------------|
| GivenName | name | Required, String | Direct mapping |
| FamilyName | lname | Required, String | Direct mapping |
| Gender | gender | Required, String | M→"Male", F→"Female" |
| Organisation | country_id | Required, ObjectId | Country code lookup |
| BirthDate | date_of_birth | Required, Date | ISO date parsing |
| IFId | ifid | Required, String | Direct mapping |

## Duplicate Detection Algorithm

### Detection Logic
1. **Primary Check**: If email field exists and is non-empty, search by email
2. **Secondary Check**: If no email, search by composite key (name + lname + ifid)
3. **Priority Rule**: IFId takes precedence as the unique identifier

### Implementation
```javascript
async function checkDuplicate(personData) {
  // Check by email first
  if (personData.email && personData.email.trim() !== '') {
    const duplicate = await Person.findOne({ email: personData.email });
    if (duplicate) return duplicate;
  }
  
  // Check by composite key
  const duplicate = await Person.findOne({
    name: personData.name,
    lname: personData.lname,
    ifid: personData.ifid
  });
  
  return duplicate;
}
```

## Error Handling

### Error Categories
1. **Client Errors (4xx)**
   - 400: Bad Request (malformed XML, validation errors)
   - 413: Payload Too Large (file size exceeded)
   - 415: Unsupported Media Type (non-XML files)

2. **Server Errors (5xx)**
   - 500: Internal Server Error (database connection, parsing errors)
   - 503: Service Unavailable (database maintenance)

### Error Response Format
```json
{
  "success": false,
  "message": "Human-readable error message",
  "error": "Technical error details",
  "code": "ERROR_CODE",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Security Measures

### File Upload Security
- **File Type Validation**: Only .xml files accepted
- **MIME Type Verification**: Server-side MIME type checking
- **File Size Limits**: Maximum 10MB per upload
- **XML Injection Prevention**: Secure parser configuration

### Data Security
- **Input Sanitization**: All user inputs sanitized before processing
- **NoSQL Injection Prevention**: Mongoose query parameterization
- **Environment Variables**: Sensitive data stored in environment variables
- **HTTPS Enforcement**: SSL/TLS encryption in production

### Database Security
- **Connection Encryption**: TLS/SSL for database connections
- **Authentication**: MongoDB Atlas authentication required
- **Network Security**: IP whitelisting for database access
- **Backup & Recovery**: Automated backups with point-in-time recovery

## Performance Specifications

### Response Times (Target)
- **File Upload**: < 2 seconds for files up to 1MB
- **Duplicate Detection**: < 100ms per query
- **XML Parsing**: < 500ms for typical athlete files
- **Database Operations**: < 50ms for CRUD operations

### Throughput
- **Concurrent Users**: Up to 100 simultaneous uploads
- **File Processing**: 1000+ athletes per minute
- **Database Queries**: 10,000+ queries per second

### Scalability
- **Horizontal Scaling**: Stateless backend supports load balancing
- **Database Scaling**: MongoDB Atlas auto-scaling
- **CDN Support**: Static assets can be served via CDN
- **Caching**: Redis integration ready for session management

## Deployment Configuration

### Environment Variables
```bash
# Backend Configuration
PORT=8080
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/db
MAX_FILE_SIZE=10485760
UPLOAD_TIMEOUT=30000

# Frontend Configuration
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_MAX_FILE_SIZE=10485760
```

### Docker Support
```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 8080
CMD ["npm", "start"]
```

## Monitoring & Logging

### Application Logging
- **Winston**: Structured logging with multiple transports
- **Log Levels**: Error, Warn, Info, Debug
- **Log Rotation**: Daily rotation with compression
- **Error Tracking**: Detailed stack traces for debugging

### Performance Monitoring
- **Response Time Tracking**: API endpoint performance metrics
- **Database Query Monitoring**: Slow query detection
- **Memory Usage**: Node.js heap monitoring
- **File Upload Metrics**: Upload success/failure rates

## Testing Strategy

### Unit Tests
- **Backend**: Jest with Supertest for API testing
- **Frontend**: Vitest with React Testing Library
- **Coverage**: Minimum 80% code coverage required

### Integration Tests
- **API Endpoints**: Full request/response cycle testing
- **Database Operations**: CRUD operation validation
- **File Processing**: XML parsing and validation tests

### Property-Based Tests
- **fast-check**: Random input generation for robust testing
- **Correctness Properties**: 18 properties covering all requirements
- **Test Iterations**: Minimum 100 iterations per property

## Maintenance & Support

### Regular Maintenance
- **Dependency Updates**: Monthly security updates
- **Database Optimization**: Quarterly index analysis
- **Performance Tuning**: Ongoing monitoring and optimization
- **Backup Verification**: Weekly backup integrity checks

### Support Levels
- **Level 1**: Basic configuration and setup assistance
- **Level 2**: Bug fixes and minor enhancements
- **Level 3**: Major feature development and architecture changes

## Compliance & Standards

### Web Standards
- **HTML5**: Semantic markup and accessibility
- **CSS3**: Modern styling with responsive design
- **ES2020+**: Modern JavaScript features
- **REST API**: RESTful API design principles

### Data Standards
- **ISO 8601**: Date/time formatting
- **UTF-8**: Character encoding
- **JSON**: Data interchange format
- **XML**: Olympic Data Feed (ODF) compliance

### Security Standards
- **OWASP**: Web application security guidelines
- **HTTPS**: Transport layer security
- **Input Validation**: Comprehensive data validation
- **Error Handling**: Secure error message handling