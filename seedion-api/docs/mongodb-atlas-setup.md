# MongoDB Atlas Setup Guide

## Overview

This guide walks you through setting up MongoDB Atlas (cloud database) for the XML Person Uploader project instead of using a local MongoDB installation.

## Prerequisites

- A MongoDB Atlas account (free tier available)
- Internet connection

## Step-by-Step Setup

### 1. Create MongoDB Atlas Account

1. Visit [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Click "Try Free" or "Sign In" if you already have an account
3. Complete the registration process
4. Verify your email address

### 2. Create a New Project

1. After logging in, click "New Project"
2. Enter project name: `XML Person Uploader`
3. Click "Next" and then "Create Project"

### 3. Create a Database Cluster

1. Click "Build a Database"
2. Choose **M0 Sandbox (FREE)** tier
3. Select your preferred cloud provider:
   - **AWS** (recommended for most regions)
   - **Google Cloud**
   - **Azure**
4. Choose a region close to your location for better performance
5. Cluster Name: `xml-uploader-cluster` (or any name you prefer)
6. Click "Create Cluster"
7. Wait 1-3 minutes for cluster creation

### 4. Configure Database Access (Create Database User)

1. In the left sidebar, click "Database Access"
2. Click "Add New Database User"
3. Choose "Password" as authentication method
4. Enter username: `xml-uploader-user` (or your preferred username)
5. Click "Autogenerate Secure Password" or create your own strong password
6. **Important**: Copy and save the password securely
7. Database User Privileges: Select "Read and write to any database"
8. Click "Add User"

### 5. Configure Network Access

1. In the left sidebar, click "Network Access"
2. Click "Add IP Address"
3. For development, choose one of these options:
   - **Option A (Easy)**: Click "Allow Access from Anywhere" (0.0.0.0/0)
   - **Option B (Secure)**: Click "Add Current IP Address" to only allow your current IP
4. Add a comment: "Development Access"
5. Click "Confirm"

**Security Note**: For production, always restrict access to specific IP addresses.

### 6. Get Your Connection String

1. Go to "Database" in the left sidebar
2. Click "Connect" button on your cluster
3. Select "Connect your application"
4. Choose:
   - **Driver**: Node.js
   - **Version**: 4.1 or later
5. Copy the connection string (looks like this):
   ```
   mongodb+srv://xml-uploader-user:<password>@xml-uploader-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<password>` with the actual password you created

### 7. Update Environment Configuration

1. Open your `.env` file in the project root
2. Replace the `MONGODB_URI` value with your Atlas connection string:
   ```env
   MONGODB_URI=mongodb+srv://xml-uploader-user:your-actual-password@xml-uploader-cluster.xxxxx.mongodb.net/xml_uploader_db?retryWrites=true&w=majority
   ```
3. Make sure to:
   - Replace `your-actual-password` with your real password
   - Replace `xml-uploader-cluster.xxxxx` with your actual cluster address
   - Add `/xml_uploader_db` before the `?` to specify the database name

### 8. Test the Connection

Run the validation script to test your Atlas connection:

```bash
cd seedion-api
npm run validate:setup
```

If successful, you should see:
```
✅ Connected to MongoDB
✅ Found X countries in database
✅ Country lookup working: Japan (JPN)
✅ Person model validation working
✅ All required indexes are present
🎉 Database setup validation completed successfully!
```

### 9. Seed Your Atlas Database

Run the country seeding script to populate your Atlas database:

```bash
npm run seed:countries
```

This will create the sample country data in your Atlas cluster.

## Connection String Format

Your final connection string should look like this:

```
mongodb+srv://username:password@clustername.xxxxx.mongodb.net/xml_uploader_db?retryWrites=true&w=majority
```

**Components explained:**
- `mongodb+srv://` - Atlas connection protocol
- `username:password` - Your database user credentials
- `clustername.xxxxx.mongodb.net` - Your cluster address
- `xml_uploader_db` - Database name
- `?retryWrites=true&w=majority` - Connection options

## Security Best Practices

### For Development
- Use "Allow Access from Anywhere" for convenience
- Use strong passwords for database users
- Don't commit real credentials to version control

### For Production
- Restrict network access to specific IP addresses
- Use environment variables for credentials
- Enable MongoDB Atlas security features
- Regular password rotation
- Monitor database access logs

## Troubleshooting

### Common Issues

1. **Connection Timeout**
   - Check your network access settings
   - Ensure your IP address is whitelisted
   - Verify internet connection

2. **Authentication Failed**
   - Double-check username and password
   - Ensure password doesn't contain special characters that need URL encoding
   - Verify the database user has proper permissions

3. **Database Not Found**
   - MongoDB will create the database automatically when first document is inserted
   - This is normal behavior

### URL Encoding Special Characters

If your password contains special characters, you need to URL encode them:

| Character | URL Encoded |
|-----------|-------------|
| @         | %40         |
| :         | %3A         |
| /         | %2F         |
| ?         | %3F         |
| #         | %23         |
| [         | %5B         |
| ]         | %5D         |
| %         | %25         |

Example:
- Password: `myP@ssw0rd!`
- URL Encoded: `myP%40ssw0rd!`

## Atlas Dashboard Features

Once connected, you can use the Atlas dashboard to:

- **Browse Collections**: View your data in a web interface
- **Performance Advisor**: Get optimization recommendations
- **Real-time Performance Panel**: Monitor database performance
- **Backup**: Automatic backups (available in paid tiers)
- **Alerts**: Set up monitoring alerts

## Cost Information

- **M0 Sandbox (Free Tier)**:
  - 512 MB storage
  - Shared RAM and vCPU
  - No backup
  - Perfect for development and testing

- **Paid Tiers**: Available when you need more resources or production features

## Next Steps

After successful Atlas setup:

1. ✅ Test the connection with `npm run validate:setup`
2. ✅ Seed the database with `npm run seed:countries`
3. ✅ Run tests to ensure everything works: `npm test`
4. ✅ Continue with the next implementation tasks

Your MongoDB Atlas database is now ready for the XML Person Uploader application!