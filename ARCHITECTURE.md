# 🏗️ Architecture & Implementation Details

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐   │
│  │  Dashboard  │  │ Message List │  │  Message Detail     │   │
│  └─────────────┘  └──────────────┘  └─────────────────────┘   │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐   │
│  │   Search    │  │   Filters    │  │  Customer Profile   │   │
│  └─────────────┘  └──────────────┘  └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                    HTTP + WebSocket
                              │
┌─────────────────────────────────────────────────────────────────┐
│                    Backend (Node.js + Express)                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    RESTful API Endpoints                  │  │
│  │  /api/messages  /api/customers  /api/agents              │  │
│  │  /api/canned-responses                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Socket.io Server                       │  │
│  │  Real-time: new-message, message-updated, agent-status   │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   NLP Urgency Engine                      │  │
│  │  Keyword Analysis • Sentiment • Linguistic Patterns      │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                         SQLite DB
                              │
┌─────────────────────────────────────────────────────────────────┐
│                         Database Schema                          │
│  ┌──────────┐  ┌──────────┐  ┌────────┐  ┌────────────────┐   │
│  │ Messages │  │Customers │  │ Agents │  │ Canned Responses│   │
│  └──────────┘  └──────────┘  └────────┘  └────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **Socket.io**: Real-time bidirectional communication
- **SQLite3**: Embedded database
- **Natural**: Natural language processing library
- **csv-parser**: CSV file parsing
- **uuid**: Unique identifier generation

### Frontend
- **React 18**: UI library
- **Socket.io-client**: WebSocket client
- **Axios**: HTTP client
- **date-fns**: Date formatting
- **React Icons**: Icon library

## Database Schema

### Messages Table
```sql
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  customer_id INTEGER,
  message_body TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  urgency_score REAL DEFAULT 0,
  urgency_level TEXT DEFAULT 'low',
  status TEXT DEFAULT 'unread',
  assigned_to TEXT,
  responded_at TEXT,
  response_body TEXT,
  category TEXT,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
)
```

### Customers Table
```sql
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT,
  email TEXT,
  phone TEXT,
  loan_status TEXT DEFAULT 'none',
  total_loans INTEGER DEFAULT 0,
  defaulted_loans INTEGER DEFAULT 0,
  credit_score INTEGER DEFAULT 500,
  registration_date TEXT,
  last_activity TEXT
)
```

### Agents Table
```sql
CREATE TABLE agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  status TEXT DEFAULT 'offline',
  active_conversations INTEGER DEFAULT 0,
  last_active TEXT
)
```

### Canned Responses Table
```sql
CREATE TABLE canned_responses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT,
  usage_count INTEGER DEFAULT 0,
  created_at TEXT
)
```

## AI Urgency Detection Algorithm

### Algorithm Overview

The urgency detection system uses a multi-factor scoring algorithm:

```javascript
function calculateUrgencyScore(messageBody) {
  let score = 0;
  
  // 1. Keyword Matching (0-50 points)
  score += matchUrgencyKeywords(text);
  
  // 2. Linguistic Patterns (0-15 points)
  score += analyzeQuestionMarks(text);
  score += analyzeExclamations(text);
  score += analyzeCapsWords(text);
  
  // 3. Sentiment Analysis (0-20 points)
  score += detectNegativeSentiment(text);
  
  // 4. Time Sensitivity (0-10 points)
  score += detectTimeSensitiveLanguage(text);
  
  // 5. Category Detection
  category = detectCategory(text);
  
  // Normalize to 0-100
  normalizedScore = Math.min(100, score * 2);
  
  return {
    score: normalizedScore,
    level: determineLevel(normalizedScore),
    category: category
  };
}
```

### Urgency Keywords by Level

**Critical Keywords (10 points each):**
- urgent, emergency, immediately, asap, critical
- stuck, blocked, can't access, locked out
- fraud, unauthorized, scam, hack, stolen

**High Keywords (7 points each):**
- loan approval, disbursed, rejected, denied
- deadline, overdue, late fee, default
- payment failed, error, issue, problem

**Medium Keywords (4 points each):**
- update, change, modify, help, need
- question, status, review, application

**Low Keywords (1 point each):**
- thank, thanks, info, information

### Category Detection

Categories identified:
- **loan_approval**: Keywords like "approval", "approved", "when will"
- **loan_rejection**: Keywords like "rejected", "denied", "why was"
- **payment_issue**: Keywords like "payment", "overdue", "late"
- **account_issue**: Keywords like "account", "access", "login"
- **loan_extension**: Keywords like "extension", "delay", "can't pay"
- **general_inquiry**: Default category

## Real-Time Communication

### WebSocket Events

**Client → Server:**
- `agent-login`: Agent connects with credentials
- `disconnect`: Agent disconnects

**Server → Client:**
- `new-message`: New customer message received
- `message-updated`: Message status/assignment changed
- `message-responded`: Agent sent response
- `agent-status-update`: Agent online/offline status

### Event Flow Example

```
Customer sends message (via API)
         ↓
Server receives and processes
         ↓
AI analyzes urgency
         ↓
Save to database
         ↓
Broadcast "new-message" event
         ↓
All connected agents receive update
         ↓
UI updates in real-time
```

## API Design

### RESTful Principles

All endpoints follow REST conventions:
- **GET**: Retrieve resources
- **POST**: Create resources
- **PATCH**: Partial update
- **PUT**: Full update
- **DELETE**: Remove resources

### Response Format

```json
{
  "data": { ... },
  "error": null,
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### Error Handling

```json
{
  "error": {
    "message": "Description of error",
    "code": "ERROR_CODE",
    "details": { ... }
  }
}
```

## Security Considerations

### Current Implementation (Demo)
- No authentication (for demo purposes)
- No authorization checks
- No input sanitization
- No rate limiting

### Production Recommendations
1. **Authentication**: JWT-based auth
2. **Authorization**: Role-based access control
3. **Input Validation**: Joi or Yup schemas
4. **SQL Injection**: Parameterized queries (already implemented)
5. **XSS Protection**: Content Security Policy
6. **Rate Limiting**: Express-rate-limit
7. **HTTPS**: TLS encryption
8. **Environment Variables**: Secure secret management

## Performance Optimizations

### Database
- Indexes on frequently queried columns
- Query optimization
- Connection pooling (for production DB)

### Frontend
- React.memo for component optimization
- Lazy loading for routes
- Debounced search input
- Virtual scrolling for large lists

### Backend
- Response caching
- WebSocket connection management
- Efficient event broadcasting

## Scalability Path

### Phase 1: Single Server
- Current implementation
- SQLite database
- All components on one server

### Phase 2: Horizontal Scaling
- Load balancer (NGINX)
- Multiple application servers
- Migrate to PostgreSQL
- Redis for session management

### Phase 3: Microservices
- Message service
- Customer service
- Notification service
- Analytics service
- Message queue (RabbitMQ)

### Phase 4: Cloud Native
- Kubernetes orchestration
- Auto-scaling
- Multi-region deployment
- CDN for static assets

## Testing Strategy

### Unit Tests
- Urgency detection algorithm
- API endpoint logic
- React components

### Integration Tests
- API endpoints with database
- WebSocket communication
- Frontend-backend integration

### E2E Tests
- User workflows
- Real-time features
- Multi-agent scenarios

## Monitoring & Logging

### Recommended Tools
- **Application Monitoring**: New Relic, DataDog
- **Error Tracking**: Sentry
- **Logging**: Winston, Morgan
- **Analytics**: Google Analytics, Mixpanel

### Metrics to Track
- Response time
- Message volume
- Agent activity
- Urgency distribution
- Resolution time
- Customer satisfaction

## Deployment

### Development
```bash
npm run dev
```

### Production Build

Frontend:
```bash
npm run build
serve -s build
```

Backend:
```bash
NODE_ENV=production npm start
```

### Container Deployment (Docker)

```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

```dockerfile
# Frontend Dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Future Enhancements

### AI/ML Improvements
- Train custom NLP model on historical data
- Sentiment analysis using BERT
- Auto-response generation
- Intent classification
- Language detection and translation

### Features
- File attachments
- Voice messages
- Video calls
- Screen sharing
- Co-browsing
- Chatbots for common queries
- Email integration
- SMS integration
- Social media integration

### Analytics
- Agent performance dashboards
- Customer satisfaction scoring
- Response time analytics
- Resolution rate tracking
- Peak hour analysis
- Trend identification

## Code Quality

### Linting
```bash
npm run lint
```

### Formatting
```bash
npm run format
```

### Pre-commit Hooks
```bash
npm run prepare
```

## Documentation

All code includes:
- JSDoc comments
- README files
- API documentation
- Architecture diagrams
- Setup guides

---

**Built for Branch Technical Assessment**
**Author**: CS Messaging Team
**Version**: 1.0.0