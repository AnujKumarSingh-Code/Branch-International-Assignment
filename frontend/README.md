# 🌿 Branch CS Messaging Web App

A comprehensive customer service messaging platform with real-time updates, AI-powered urgency detection, and intelligent message routing.

## 📋 Features

### Core Features ✅
- ✅ **Multi-Agent Support**: Multiple agents can log in simultaneously and handle messages
- ✅ **Real-Time Updates**: WebSocket integration for instant message updates
- ✅ **AI-Powered Urgency Detection**: NLP-based algorithm to prioritize messages
- ✅ **Smart Search**: Search across messages, customers, and content
- ✅ **Advanced Filtering**: Filter by status, urgency level, and more
- ✅ **Customer Profiles**: View comprehensive customer information and history
- ✅ **Canned Responses**: Quick reply templates for common queries
- ✅ **Message Simulator**: Test the system with simulated customer messages
- ✅ **Category Detection**: Automatic categorization of messages (loan approval, payment issues, etc.)
- ✅ **Responsive Design**: Works on desktop, tablet, and mobile devices

### Technical Highlights
- **Backend**: Node.js + Express + Socket.io
- **Frontend**: React with real-time WebSocket integration
- **Database**: SQLite (easily swappable to PostgreSQL/MySQL)
- **NLP**: Natural language processing for urgency detection
- **Architecture**: RESTful API + WebSocket for real-time features

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

### Installation Steps

1. **Extract or Clone the Project**
   ```bash
   cd cs-messaging-app
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Initialize Database**
   ```bash
   npm run init-db
   ```

4. **Seed Database with CSV Data**
   
   First, create a `data` directory and copy the CSV file:
   ```bash
   mkdir -p ../data
   # Copy GeneralistRails_Project_MessageData.csv to ../data/
   ```
   
   Then seed the database:
   ```bash
   npm run seed
   ```

5. **Start Backend Server**
   ```bash
   npm start
   # Server will run on http://localhost:3001
   ```

6. **Setup Frontend** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm start
   # Frontend will run on http://localhost:3000
   ```

7. **Access the Application**
   
   Open your browser and navigate to: http://localhost:3000

## 📁 Project Structure

```
cs-messaging-app/
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── scripts/
│   │   ├── initDatabase.js      # Database schema initialization
│   │   └── seedMessages.js      # CSV data import script
│   ├── utils/
│   │   └── urgencyDetection.js  # NLP urgency detection algorithm
│   ├── server.js                # Main Express + Socket.io server
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AgentLogin.js        # Agent selection screen
│   │   │   ├── Dashboard.js         # Statistics dashboard
│   │   │   ├── MessageList.js       # Message inbox
│   │   │   ├── MessageDetail.js     # Message viewer & responder
│   │   │   ├── CustomerProfile.js   # Customer information panel
│   │   │   ├── SearchBar.js         # Search functionality
│   │   │   ├── FilterBar.js         # Filter controls
│   │   │   └── NewMessageSimulator.js # Test message generator
│   │   ├── App.js                   # Main application component
│   │   ├── App.css                  # Application styles
│   │   ├── index.js                 # React entry point
│   │   └── index.css
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── .env
├── data/
│   └── GeneralistRails_Project_MessageData.csv
└── README.md
```

## 🎯 Usage Guide

### Agent Login
1. Open the application at http://localhost:3000
2. Select an agent profile (Sarah Johnson, Mike Chen, or Emily Davis)
3. You'll be logged in automatically (no authentication required for demo)

### Viewing Messages
- Messages are displayed in the left panel, sorted by urgency
- Click on any message to view full details
- Messages are color-coded:
  - 🟡 Yellow background = Unread
  - 🔴 Red dot = Critical urgency
  - 🟠 Orange dot = High urgency
  - 🟡 Yellow dot = Medium urgency
  - 🟢 Green dot = Low urgency

### Responding to Messages
1. Click on a message to open it
2. View the customer profile on the right panel
3. Use the text area to type your response, or
4. Click "Canned Responses" to select a pre-written template
5. Click "Send Response" to submit

### Search and Filter
- **Search**: Enter keywords to search across all messages and customers
- **Status Filter**: Filter by Unread, In Progress, or Resolved
- **Urgency Filter**: Filter by Critical, High, Medium, or Low urgency

### Simulating New Messages
1. Click the "Simulate Message" button in the sidebar
2. Enter a customer ID and message text
3. Click "Send Message" to create a new message
4. Watch it appear in real-time across all agent screens!

## 🤖 AI Urgency Detection

The system uses a sophisticated NLP algorithm to automatically detect message urgency:

### How It Works
1. **Keyword Analysis**: Scans for urgent keywords (e.g., "urgent", "emergency", "ASAP")
2. **Sentiment Analysis**: Detects negative sentiment and frustration
3. **Linguistic Patterns**: 
   - Multiple question marks = higher urgency
   - ALL CAPS words = higher urgency
   - Exclamation marks = emotion/urgency
4. **Category Detection**: Identifies message type (loan approval, payment issues, etc.)
5. **Score Calculation**: Combines all factors into a 0-100 urgency score

### Urgency Levels
- **Critical (70-100)**: Requires immediate attention
- **High (40-69)**: Important, respond soon
- **Medium (20-39)**: Standard priority
- **Low (0-19)**: General inquiries

## 📊 API Endpoints

### Messages
- `GET /api/messages` - Get all messages (with filters)
- `GET /api/messages/:id` - Get single message
- `POST /api/messages` - Create new message
- `PATCH /api/messages/:id` - Update message status
- `POST /api/messages/:id/respond` - Send response
- `GET /api/messages/stats` - Get message statistics

### Customers
- `GET /api/customers/:id` - Get customer details
- `GET /api/customers/:id/messages` - Get customer message history
- `GET /api/customers/search/:query` - Search customers

### Agents
- `GET /api/agents` - Get all agents

### Canned Responses
- `GET /api/canned-responses` - Get all canned responses
- `POST /api/canned-responses` - Create new canned response
- `POST /api/canned-responses/:id/use` - Track usage

### WebSocket Events
- `agent-login` - Agent connects to system
- `new-message` - New message created
- `message-updated` - Message status changed
- `message-responded` - Response sent
- `agent-status-update` - Agent online/offline status

## 🔧 Configuration

### Backend Configuration
Edit `backend/.env`:
```env
PORT=3001
NODE_ENV=development
```

### Frontend Configuration
Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_SOCKET_URL=http://localhost:3001
```

## 🎥 Demo Video Script

Here's what to cover in your demo video:

1. **Introduction** (30 seconds)
   - Show the login screen
   - Explain the multi-agent capability

2. **Dashboard Tour** (1 minute)
   - Show message statistics
   - Explain urgency distribution
   - Show real-time updates

3. **Message Management** (2 minutes)
   - Browse messages
   - Show search functionality
   - Demonstrate filtering
   - Open a message and view customer profile

4. **Urgency Detection** (1.5 minutes)
   - Show different urgency levels
   - Explain how it works
   - Show category detection

5. **Responding to Messages** (2 minutes)
   - Type a custom response
   - Use a canned response
   - Show the message being marked as resolved

6. **Real-Time Features** (1.5 minutes)
   - Simulate a new message
   - Show it appearing instantly
   - Demonstrate multi-agent awareness

7. **Code Walkthrough** (2 minutes)
   - Show urgency detection algorithm
   - Explain WebSocket integration
   - Show database schema

## 🚧 Troubleshooting

### Common Issues

**Port already in use**
```bash
# Kill the process using port 3001
lsof -ti:3001 | xargs kill -9

# Or change the port in backend/.env
PORT=3002
```

**Database not found**
```bash
# Run database initialization
cd backend
npm run init-db
npm run seed
```

**Frontend can't connect to backend**
- Ensure backend is running on port 3001
- Check `frontend/.env` has correct API_URL
- Check for CORS issues in browser console

**CSV file not found during seeding**
```bash
# Ensure CSV is in the correct location
mkdir -p data
cp /path/to/GeneralistRails_Project_MessageData.csv data/
```

## 🔮 Future Enhancements

Potential improvements for production:

1. **Authentication & Authorization**
   - JWT-based authentication
   - Role-based access control
   - Session management

2. **Database**
   - Migrate to PostgreSQL for production
   - Add connection pooling
   - Implement database migrations

3. **Advanced Features**
   - Email notifications
   - SMS integration
   - Attachment support
   - Message templates editor
   - Analytics dashboard
   - SLA tracking
   - Auto-assignment algorithm

4. **Scalability**
   - Redis for session management
   - Message queue (RabbitMQ/Redis)
   - Horizontal scaling
   - CDN for static assets

5. **AI Enhancements**
   - Sentiment analysis
   - Auto-response suggestions
   - Intent classification
   - Language translation

## 📝 Notes

- This is a demo application designed for evaluation purposes
- Authentication is simplified for demo purposes
- Uses SQLite for easy setup (recommended to use PostgreSQL in production)
- All customer data is simulated/anonymized from the provided CSV

## 👨‍💻 Development

### Running in Development Mode

Backend with auto-reload:
```bash
cd backend
npm run dev  # Uses nodemon
```

Frontend with hot reload:
```bash
cd frontend
npm start
```

### Building for Production

Frontend:
```bash
cd frontend
npm run build
# Output will be in frontend/build/
```

Backend:
```bash
cd backend
npm start
```

## 📄 License

This project was created as part of a technical assessment for Branch.

---

**Built with ❤️ for Branch**