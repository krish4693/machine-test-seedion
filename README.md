# XML Person Uploader

This is a simple website where you can upload XML files with athlete information. It saves the data to a database and checks for duplicates.

## How to run this

You need to start two things: the backend (server) and the frontend (website).

### Start the Backend
Open your terminal and type:
```bash
cd seedion-api
npm install
npm run dev
```

You should see "Server running on port 8080" - that means it's working!

### Start the Frontend
Open a NEW terminal window and type:
```bash
cd seedion-frontend
npm install
npm run dev
```

You should see a web address like "http://localhost:5173" - open that in your browser.

### Use the app
1. Go to http://localhost:5173 in your browser
2. Click "Choose File" and pick an XML file
3. Click "Upload" 
4. The app will tell you if it worked or if there's a problem

That's it! Both parts need to be running at the same time for the app to work.