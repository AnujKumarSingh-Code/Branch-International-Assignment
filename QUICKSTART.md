# 🚀 Quick Start Guide

Get the Branch CS Messaging App running in 5 minutes!

## Option 1: Automated Setup (Recommended)

### macOS / Linux
```bash
chmod +x setup.sh
./setup.sh
```

### Windows
```cmd
setup.bat
```

## Option 2: Manual Setup

### Step 1: Install Backend
```bash
cd backend
npm install
npm run init-db
npm run seed
```

### Step 2: Install Frontend
```bash
cd frontend
npm install
```

### Step 3: Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Step 4: Access the App
Open http://localhost:3000 in your browser

## 📝 First Steps

1. **Login**: Select an agent (Sarah, Mike, or Emily)
2. **View Messages**: Browse messages sorted by urgency
3. **Respond**: Click a message, write a response, and send
4. **Test Real-Time**: Use "Simulate Message" to send a test message
5. **Search & Filter**: Try searching and filtering messages

## 🎯 Key Features to Test

- ✅ Urgency detection (notice the color-coded dots)
- ✅ Real-time updates (send a simulated message)
- ✅ Search functionality (search for "loan")
- ✅ Canned responses (click the canned responses button)
- ✅ Customer profiles (view on the right panel)
- ✅ Filters (filter by status or urgency)

## 🆘 Need Help?

**Backend won't start?**
- Make sure port 3001 is free
- Run `npm run init-db` if database is missing

**Frontend won't start?**
- Make sure port 3000 is free
- Check that backend is running on port 3001

**Can't see messages?**
- Make sure you ran `npm run seed` in the backend
- Check that the CSV file exists in the data/ directory

## 📚 Full Documentation

See README.md for comprehensive documentation and API reference.