# XML Person Uploader

A professional MERN stack application for uploading XML files containing Olympic golf tournament athlete data, parsing the content, checking for duplicates, and managing database records with user confirmation workflows.

## 🎯 Project Overview

This application processes XML files containing athlete information from Olympic golf tournaments, extracts person data, performs intelligent duplicate detection, and provides a user-friendly interface for managing data conflicts. Built with modern web technologies and following enterprise-grade practices.

### Key Features

- ✅ **XML File Processing**: Secure upload and parsing of XML files with athlete data
- ✅ **Smart Duplicate Detection**: Multi-layered duplicate checking using email, name combinations, and IFId
- ✅ **User Confirmation Workflows**: Interactive modals for overwrite decisions
- ✅ **MongoDB Atlas Integration**: Cloud-based database with proper indexing and validation
- ✅ **Real-time Feedback**: Comprehensive error handling and user notifications
- ✅ **Professional UI**: Clean, responsive React interface built with Vite
- ✅ **Comprehensive Testing**: Unit tests, integration tests, and property-based testing
- ✅ **Production Ready**: Environment configuration, logging, and deployment documentation

## 🏗️ Architecture

```
┌─────────────────┐    HTTP/JSON    ┌─────────────────┐    Mongoose    ┌─────────────────┐
│                 │ ──────────────► │                 │ ─────────────► │                 │
│  React Frontend │                 │ Express Backend │                │ MongoDB Atlas   │
│   (Port 5173)   │ ◄────────────── │   (Port 8080)   │ ◄───────────── │   (Cloud DB)    │
└─────────────────┘    Responses    └─────────────────┘    Results     └─────────────────┘
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 18 + Vite | Modern UI with fast development |
| **Backend** | Node.js + Express | RESTful API server |
| **Database** | MongoDB Atlas | Cloud database with global distribution |
| **XML Parsing** | fast-xml-parser | High-performance XML processing |
| **Testing** | Jest + Vitest + fast-check | Comprehensive test coverage |
| **Development** | Nodemon + Hot Reload | Efficient development workflow |

## 📁 Project Structure

```
test-seedion/
├── 📁 seedion-frontend/          # React.js application (Vite-based)
│   ├── 📁 src/
│   │   ├── 📁 components/        # React components
│   │   │   ├── XMLUploadPage.jsx # Main upload interface
│   │   │   ├── FileInput.jsx     # File selection component
│   │   │   ├── ConfirmationModal.jsx # Overwrite confirmation
│   │   │   └── StatusAlert.jsx   # User feedback alerts
│   │   ├── 📁 services/          # API integration
│   │   │   └── api.js           # Axios HTTP client
│   │   ├── App.jsx              # Main app component
│   │   └── main.jsx             # Application entry point
│   ├── package.json             # Frontend dependencies
│   └── vite.config.js           # Vite configuration
├── 📁 seedion-api/               # Node.js/Express backend
│   ├── 📁 controllers/          # Request handlers
│   │   └── uploadController.js  # XML upload logic
│   ├── 📁 services/             # Business logic
│   │   ├── xmlParser.js         # XML parsing service
│   │   ├── personService.js     # Person CRUD operations
│   │   └── countryService.js    # Country resolution
│   ├── 📁 models/               # Database schemas
│   │   ├── Person.js            # Person data model
│   │   └── Country.js           # Country reference model
│   ├── 📁 routes/               # API endpoints
│   │   └── uploadRoutes.js      # Upload route definitions
│   ├── 📁 middleware/           # Express middleware
│   │   └── upload.js            # Multer file upload config
│   ├── 📁 scripts/              # Database utilities
│   │   ├── seedCountries.js     # Sample data seeding
│   │   ├── validateSetup.js     # Setup validation
│   │   └── createIndexes.js     # Database index creation
│   ├── 📁 test/                 # Test suites
│   │   ├── models.test.js       # Model tests
│   │   ├── services.test.js     # Service tests
│   │   └── api.test.js          # API endpoint tests
│   ├── 📁 docs/                 # Technical documentation
│   │   ├── database-setup.md    # Database configuration
│   │   └── mongodb-atlas-setup.md # Atlas setup guide
│   ├── server.js                # Express server entry point
│   └── package.json             # Backend dependencies
├── 📁 sample-data/               # Test XML files and demo data
│   ├── 📁 demo/                 # Professional demo package
│   ├── valid-single-athlete.xml # Basic test file
│   ├── duplicate-test-athlete.xml # Duplicate detection test
│   ├── malformed-xml.xml        # Error handling test
│   └── README.md                # Sample data documentation
├── 📁 .kiro/specs/xml-person-uploader/ # Project specifications
│   ├── requirements.md          # Functional requirements
│   ├── design.md                # System design document
│   └── tasks.md                 # Implementation plan
├── .env                         # Environment configuration
├── .env.example                 # Environment template
└── README.md                    # This documentation
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** v16 or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **MongoDB Atlas** account (free tier available) or local MongoDB
- **Git** for version control

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd test-seedion

# Install backend dependencies
cd seedion-api
npm install

# Install frontend dependencies
cd ../seedion-frontend
npm install
```

### 2. Database Setup

**Option A: MongoDB Atlas (Recommended)**

1. Create a free MongoDB Atlas account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Follow our detailed [MongoDB Atlas Setup Guide](seedion-api/docs/mongodb-atlas-setup.md)
3. Get your connection string and update `.env`

**Option B: Local MongoDB**

```bash
# Install MongoDB locally
# macOS with Homebrew:
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community

# Update .env with local connection:
# MONGODB_URI=mongodb://localhost:27017/xml_uploader_db
```

### 3. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your settings
# Required: Update MONGODB_URI with your Atlas connection string
```

**Example .env configuration:**
```env
# Backend Configuration
PORT=8080
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/xml_uploader_db?retryWrites=true&w=majority
NODE_ENV=development
MAX_FILE_SIZE=10485760
UPLOAD_TIMEOUT=30000

# Frontend Configuration
VITE_API_URL=http://localhost:8080/api
```

### 4. Initialize Database

```bash
cd seedion-api

# Validate database connection
npm run validate:setup

# Seed sample countries (20 countries for testing)
npm run seed:countries

# Create database indexes for optimal performance
npm run create:indexes
```

### 5. Start the Application

**Terminal 1 - Backend Server:**
```bash
cd seedion-api
npm run dev
```
✅ Backend running at: http://localhost:8080

**Terminal 2 - Frontend Development Server:**
```bash
cd seedion-frontend
npm run dev
```
✅ Frontend running at: http://localhost:5173

### 6. Verify Installation

1. Open http://localhost:5173 in your browser
2. You should see the XML Person Uploader interface
3. Try uploading a sample XML file from `sample-data/valid-single-athlete.xml`
4. Check the backend logs for successful processing

## 📋 Available Scripts

### Backend Scripts (`seedion-api/`)

| Script | Command | Description |
|--------|---------|-------------|
| **Development** | `npm run dev` | Start server with auto-reload (nodemon) |
| **Production** | `npm start` | Start production server |
| **Testing** | `npm test` | Run all tests with Jest |
| **Watch Tests** | `npm run test:watch` | Run tests in watch mode |
| **Database Setup** | `npm run validate:setup` | Validate database connection and setup |
| **Seed Data** | `npm run seed:countries` | Populate database with sample countries |
| **Create Indexes** | `npm run create:indexes` | Ensure all database indexes exist |
| **Atlas Helper** | `npm run setup:atlas` | Interactive MongoDB Atlas setup |

### Frontend Scripts (`seedion-frontend/`)

| Script | Command | Description |
|--------|---------|-------------|
| **Development** | `npm run dev` | Start Vite development server |
| **Build** | `npm run build` | Build for production |
| **Preview** | `npm run preview` | Preview production build |
| **Testing** | `npm test` | Run tests with Vitest |
| **Test UI** | `npm run test:ui` | Run tests with visual UI |

## 🔌 API Documentation

### Base URL
```
http://localhost:8080/api
```

### Endpoints

#### 1. Upload XML File

**POST** `/api/upload-xml`

Upload an XML file containing athlete data for processing.

**Request:**
```http
POST /api/upload-xml
Content-Type: multipart/form-data

Body:
- file: <XML file> (required)
```

**Response - New Person Created:**
```json
{
  "success": true,
  "message": "Person created successfully",
  "personId": "507f1f77bcf86cd799439011",
  "status": "created",
  "data": {
    "name": "Hideki",
    "lname": "Matsuyama",
    "gender": "Male",
    "country_id": "674dff5a5d9d664a1f613221",
    "date_of_birth": "1992-02-25T00:00:00.000Z",
    "ifid": "13562",
    "email": "",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Response - Duplicate Detected:**
```json
{
  "success": false,
  "message": "Record already exists. Do you want to rewrite?",
  "status": "duplicate",
  "existingPerson": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Hideki",
    "lname": "Matsuyama",
    "email": "",
    "gender": "Male",
    "ifid": "13562",
    "createdAt": "2024-01-15T10:30:00.000Z"
  },
  "newPersonData": {
    "name": "Hideki",
    "lname": "Matsuyama",
    "gender": "Male",
    "country_id": "674dff5a5d9d664a1f613221",
    "date_of_birth": "1992-02-25T00:00:00.000Z",
    "ifid": "13562",
    "email": ""
  }
}
```

**Response - Error:**
```json
{
  "success": false,
  "message": "XML parsing failed: Invalid XML structure",
  "error": "Unexpected token < in JSON at position 0",
  "status": "error"
}
```

#### 2. Confirm Update

**POST** `/api/confirm-update`

Confirm overwriting an existing person record.

**Request:**
```json
{
  "personId": "507f1f77bcf86cd799439011",
  "personData": {
    "name": "Hideki",
    "lname": "Matsuyama",
    "gender": "Male",
    "country_id": "674dff5a5d9d664a1f613221",
    "date_of_birth": "1992-02-25",
    "ifid": "13562",
    "email": ""
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Person updated successfully",
  "personId": "507f1f77bcf86cd799439011",
  "status": "updated",
  "data": {
    "name": "Hideki",
    "lname": "Matsuyama",
    "gender": "Male",
    "country_id": "674dff5a5d9d664a1f613221",
    "date_of_birth": "1992-02-25T00:00:00.000Z",
    "ifid": "13562",
    "email": "",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:45:00.000Z"
  }
}
```

#### 3. Health Check

**GET** `/health`

Check if the API server is running and database is connected.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "database": "connected",
  "version": "1.0.0"
}
```

### HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| **200** | OK | Successful update operation |
| **201** | Created | New person record created |
| **400** | Bad Request | Invalid XML, missing fields, validation errors |
| **409** | Conflict | Duplicate person detected (requires confirmation) |
| **500** | Internal Server Error | Database errors, server issues |

### XML File Format

The system expects XML files with this structure:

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
            />
          </Athlete>
        </Composition>
      </Competitor>
    </Result>
  </Competition>
</OdfBody>
```

### Field Mapping

| XML Attribute | Database Field | Type | Transformation |
|--------------|----------------|------|----------------|
| `GivenName` | `name` | String | Direct mapping |
| `FamilyName` | `lname` | String | Direct mapping |
| `Gender` | `gender` | String | M→"Male", F→"Female" |
| `Organisation` | `country_id` | ObjectId | Country code → ObjectId lookup |
| `BirthDate` | `date_of_birth` | Date | ISO date format |
| `IFId` | `ifid` | String | Direct mapping |
| N/A | `email` | String | Default: empty string |

## 🧪 Testing

### Running Tests

**Backend Tests:**
```bash
cd seedion-api
npm test                    # Run all tests
npm run test:watch          # Run tests in watch mode
```

**Frontend Tests:**
```bash
cd seedion-frontend
npm test                    # Run all tests
npm run test:ui             # Run tests with visual interface
```

### Test Coverage

The application includes comprehensive test coverage:

- **Unit Tests**: Individual component and service testing
- **Integration Tests**: API endpoint testing with real database
- **Property-Based Tests**: Automated testing with random inputs using fast-check
- **End-to-End Tests**: Complete user workflow validation

### Sample Test Files

Use the files in `sample-data/` for manual testing:

| File | Purpose | Expected Result |
|------|---------|-----------------|
| `valid-single-athlete.xml` | Basic upload test | ✅ Success: Person created |
| `duplicate-test-athlete.xml` | Duplicate detection | ⚠️ Confirmation modal appears |
| `malformed-xml.xml` | Error handling | ❌ Error: XML parsing failed |
| `female-athlete.xml` | Gender mapping | ✅ Success: Gender = "Female" |
| `different-countries.xml` | Country resolution | ✅ Success: Multiple countries |

## 🎬 Demo Guide

### Professional Client Demo

A complete demo package is available in `sample-data/demo/` with:

1. **Curated demo files** in optimal sequence
2. **Demo script** with talking points and timing
3. **Quick reference card** for presenters
4. **Client presentation summary** for business stakeholders

### Demo Sequence

1. **Start with Success** - Upload `demo-athlete-1.xml`
   - Show clean interface and successful upload
   - Highlight real-time feedback

2. **Demonstrate Duplicate Detection** - Upload `demo-athlete-1-duplicate.xml`
   - Show intelligent duplicate detection
   - Demonstrate user confirmation workflow

3. **Show Batch Processing** - Upload `demo-multiple-athletes.xml`
   - Highlight efficiency with multiple records
   - Show country code resolution

4. **Error Handling** - Upload `demo-malformed.xml`
   - Demonstrate graceful error handling
   - Show descriptive error messages

5. **International Support** - Upload `demo-international-athletes.xml`
   - Show UTF-8 character support
   - Demonstrate global athlete data handling

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. Database Connection Issues

**Problem:** `MongooseError: Operation buffering timed out`

**Solutions:**
```bash
# Check connection string format
echo $MONGODB_URI

# Validate database setup
cd seedion-api
npm run validate:setup

# Test network connectivity
ping cluster0.xxxxx.mongodb.net
```

**Common Causes:**
- Incorrect connection string format
- Network access not configured in Atlas
- Wrong username/password
- Database user doesn't have proper permissions

#### 2. File Upload Errors

**Problem:** `MulterError: File too large`

**Solution:**
```env
# Increase file size limit in .env
MAX_FILE_SIZE=20971520  # 20MB instead of 10MB
```

**Problem:** `XML parsing failed: Invalid XML structure`

**Solutions:**
- Verify XML file is well-formed
- Check for special characters in XML
- Ensure proper UTF-8 encoding
- Use sample files for testing

#### 3. Port Conflicts

**Problem:** `Error: listen EADDRINUSE: address already in use :::8080`

**Solutions:**
```bash
# Find process using port 8080
lsof -i :8080

# Kill the process
kill -9 <PID>

# Or use different port in .env
PORT=3001
```

#### 4. Frontend Build Issues

**Problem:** `Module not found: Can't resolve 'axios'`

**Solution:**
```bash
cd seedion-frontend
rm -rf node_modules package-lock.json
npm install
```

#### 5. Country Resolution Errors

**Problem:** `Country not found for code: XYZ`

**Solutions:**
```bash
# Re-seed countries
cd seedion-api
npm run seed:countries

# Check available countries
# Use MongoDB Compass or Atlas dashboard to verify country data
```

### Environment-Specific Issues

#### macOS
```bash
# If you get permission errors
sudo chown -R $(whoami) ~/.npm

# If MongoDB connection fails with local install
brew services restart mongodb-community
```

#### Windows
```bash
# Use PowerShell or Git Bash
# Ensure Node.js is in PATH
node --version
npm --version
```

#### Linux
```bash
# If you get ENOSPC errors
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### Getting Help

1. **Check Logs**: Both frontend and backend provide detailed console logs
2. **Validate Setup**: Run `npm run validate:setup` in the backend
3. **Test with Sample Data**: Use files from `sample-data/` directory
4. **Check Network**: Ensure MongoDB Atlas network access is configured
5. **Review Documentation**: Check `seedion-api/docs/` for detailed guides

### Debug Mode

Enable debug mode for detailed logging:

```env
# Add to .env
NODE_ENV=development
DEBUG=xml-uploader:*
```

## 🚀 Deployment

### Production Environment Variables

```env
# Production .env
NODE_ENV=production
PORT=8080
MONGODB_URI=mongodb+srv://prod-user:secure-password@prod-cluster.mongodb.net/xml_uploader_prod
MAX_FILE_SIZE=10485760
UPLOAD_TIMEOUT=30000
VITE_API_URL=https://your-api-domain.com/api
```

### Build for Production

```bash
# Build frontend
cd seedion-frontend
npm run build

# The dist/ folder contains production-ready files
# Serve with nginx, Apache, or CDN
```

### Docker Deployment (Optional)

```dockerfile
# Dockerfile example for backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 8080
CMD ["npm", "start"]
```

## 📊 Performance Considerations

### Database Optimization

- **Indexes**: Automatically created for duplicate detection queries
- **Connection Pooling**: Mongoose handles connection pooling
- **Query Optimization**: Lean queries used where appropriate

### File Upload Optimization

- **Size Limits**: 10MB default limit (configurable)
- **Timeout Handling**: 30-second upload timeout
- **Memory Management**: Streaming for large files

### Frontend Performance

- **Vite**: Fast development and optimized production builds
- **Code Splitting**: Automatic code splitting for optimal loading
- **Asset Optimization**: Automatic asset optimization in production

## 🔒 Security Features

### File Upload Security

- **File Type Validation**: Only .xml files accepted
- **Size Limits**: Configurable maximum file size
- **Content Validation**: XML structure validation before processing

### Database Security

- **Input Sanitization**: All inputs sanitized before database operations
- **Parameterized Queries**: Mongoose prevents injection attacks
- **Connection Security**: TLS/SSL encryption for Atlas connections

### API Security

- **CORS Configuration**: Proper cross-origin resource sharing setup
- **Error Handling**: Secure error messages (no sensitive data exposure)
- **Request Validation**: Input validation on all endpoints

## 📈 Monitoring and Logging

### Application Logs

The application provides comprehensive logging:

- **Request Logs**: All API requests logged with timestamps
- **Error Logs**: Detailed error information for debugging
- **Database Logs**: Connection status and query performance
- **File Processing Logs**: XML parsing and validation details

### Health Monitoring

- **Health Check Endpoint**: `/health` for monitoring systems
- **Database Status**: Connection status included in health checks
- **Performance Metrics**: Response times and error rates

## 🤝 Contributing

### Development Workflow

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** changes: `git commit -m 'Add amazing feature'`
4. **Push** to branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Code Standards

- **ESLint**: JavaScript linting and formatting
- **Prettier**: Code formatting
- **Jest/Vitest**: Test coverage requirements
- **Documentation**: Update README for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ Support

### Documentation

- **API Documentation**: Complete endpoint documentation above
- **Database Setup**: [MongoDB Atlas Setup Guide](seedion-api/docs/mongodb-atlas-setup.md)
- **Sample Data**: [Sample Data Documentation](sample-data/README.md)
- **Technical Specs**: [Design Document](.kiro/specs/xml-person-uploader/design.md)

### Getting Help

1. **Check Documentation**: Review this README and linked guides
2. **Sample Files**: Test with provided sample XML files
3. **Logs**: Check console output for detailed error information
4. **Validation**: Run `npm run validate:setup` to check configuration

---

**Built with ❤️ using modern web technologies**

*This application demonstrates enterprise-grade development practices including comprehensive testing, detailed documentation, and production-ready deployment configurations.*