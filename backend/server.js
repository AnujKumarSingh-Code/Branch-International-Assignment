const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const db = require('./config/database');
const { analyzeMessage } = require('./utils/urgencyDetection');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Store connected agents
const connectedAgents = new Map();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('agent-login', (agent) => {
    connectedAgents.set(socket.id, { ...agent, socketId: socket.id });
    
    // Update agent status in database
    db.run(
      'UPDATE agents SET status = ?, last_active = ? WHERE id = ?',
      ['online', new Date().toISOString(), agent.id]
    );

    // Broadcast to all clients
    io.emit('agent-status-update', Array.from(connectedAgents.values()));
    console.log('👤 Agent logged in:', agent.name);
  });

  socket.on('disconnect', () => {
    const agent = connectedAgents.get(socket.id);
    if (agent) {
      db.run(
        'UPDATE agents SET status = ?, last_active = ? WHERE id = ?',
        ['offline', new Date().toISOString(), agent.id]
      );
      connectedAgents.delete(socket.id);
      io.emit('agent-status-update', Array.from(connectedAgents.values()));
      console.log('👋 Agent logged out:', agent.name);
    }
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// ============================================
// API Routes
// ============================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get all messages with filters
app.get('/api/messages', (req, res) => {
  const { 
    status, 
    urgency, 
    customer_id, 
    assigned_to, 
    search,
    limit = 100,
    offset = 0 
  } = req.query;

  let query = 'SELECT m.*, c.name as customer_name, c.phone FROM messages m LEFT JOIN customers c ON m.customer_id = c.id WHERE 1=1';
  const params = [];

  if (status) {
    query += ' AND m.status = ?';
    params.push(status);
  }

  if (urgency) {
    query += ' AND m.urgency_level = ?';
    params.push(urgency);
  }

  if (customer_id) {
    query += ' AND m.customer_id = ?';
    params.push(customer_id);
  }

  if (assigned_to) {
    query += ' AND m.assigned_to = ?';
    params.push(assigned_to);
  }

  if (search) {
    query += ' AND (m.message_body LIKE ? OR c.name LIKE ? OR c.phone LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  query += ' ORDER BY m.urgency_score DESC, m.timestamp DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching messages:', err);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get message statistics
app.get('/api/messages/stats', (req, res) => {
  const query = `
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) as unread,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
      SUM(CASE WHEN urgency_level = 'critical' THEN 1 ELSE 0 END) as critical,
      SUM(CASE WHEN urgency_level = 'high' THEN 1 ELSE 0 END) as high,
      SUM(CASE WHEN urgency_level = 'medium' THEN 1 ELSE 0 END) as medium,
      SUM(CASE WHEN urgency_level = 'low' THEN 1 ELSE 0 END) as low
    FROM messages
  `;

  db.get(query, (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(row);
  });
});

// Get single message by ID
app.get('/api/messages/:id', (req, res) => {
  const query = `
    SELECT m.*, c.* 
    FROM messages m 
    LEFT JOIN customers c ON m.customer_id = c.id 
    WHERE m.id = ?
  `;

  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Message not found' });
    }
    res.json(row);
  });
});

// Update message status
app.patch('/api/messages/:id', (req, res) => {
  const { status, assigned_to, response_body } = req.body;
  const updates = [];
  const params = [];

  if (status) {
    updates.push('status = ?');
    params.push(status);
  }

  if (assigned_to !== undefined) {
    updates.push('assigned_to = ?');
    params.push(assigned_to);
  }

  if (response_body) {
    updates.push('response_body = ?');
    updates.push('responded_at = ?');
    params.push(response_body);
    params.push(new Date().toISOString());
  }

  params.push(req.params.id);

  const query = `UPDATE messages SET ${updates.join(', ')} WHERE id = ?`;

  db.run(query, params, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // Fetch updated message
    db.get('SELECT * FROM messages WHERE id = ?', [req.params.id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      // Broadcast update to all connected clients
      io.emit('message-updated', row);
      
      res.json(row);
    });
  });
});

// Send response to message
app.post('/api/messages/:id/respond', (req, res) => {
  const { response_body, agent_id } = req.body;

  if (!response_body) {
    return res.status(400).json({ error: 'Response body is required' });
  }

  const query = `
    UPDATE messages 
    SET response_body = ?, responded_at = ?, status = 'resolved', assigned_to = ?
    WHERE id = ?
  `;

  db.run(
    query,
    [response_body, new Date().toISOString(), agent_id, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.get('SELECT * FROM messages WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        // Broadcast to all clients
        io.emit('message-responded', row);

        res.json(row);
      });
    }
  );
});

// Create new message (simulate customer sending message)
app.post('/api/messages', (req, res) => {
  const { customer_id, message_body } = req.body;

  if (!customer_id || !message_body) {
    return res.status(400).json({ error: 'customer_id and message_body are required' });
  }

  // Analyze message for urgency
  const analyzed = analyzeMessage({ message_body });

  const message = {
    id: uuidv4(),
    customer_id: parseInt(customer_id),
    message_body,
    timestamp: new Date().toISOString(),
    urgency_score: analyzed.urgency_score,
    urgency_level: analyzed.urgency_level,
    category: analyzed.category,
    status: 'unread'
  };

  const query = `
    INSERT INTO messages (
      id, customer_id, message_body, timestamp, 
      urgency_score, urgency_level, category, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(
    query,
    [
      message.id,
      message.customer_id,
      message.message_body,
      message.timestamp,
      message.urgency_score,
      message.urgency_level,
      message.category,
      message.status
    ],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Broadcast new message to all connected agents
      io.emit('new-message', message);

      res.status(201).json(message);
    }
  );
});

// Get customer details
app.get('/api/customers/:id', (req, res) => {
  const query = `
    SELECT c.*,
      COUNT(m.id) as total_messages,
      SUM(CASE WHEN m.status = 'unread' THEN 1 ELSE 0 END) as unread_messages
    FROM customers c
    LEFT JOIN messages m ON c.id = m.customer_id
    WHERE c.id = ?
    GROUP BY c.id
  `;

  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(row);
  });
});

// Get customer message history
app.get('/api/customers/:id/messages', (req, res) => {
  const query = 'SELECT * FROM messages WHERE customer_id = ? ORDER BY timestamp DESC';

  db.all(query, [req.params.id], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Search customers
app.get('/api/customers/search/:query', (req, res) => {
  const searchTerm = `%${req.params.query}%`;
  const query = `
    SELECT DISTINCT c.* 
    FROM customers c
    LEFT JOIN messages m ON c.id = m.customer_id
    WHERE c.id LIKE ? OR c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?
    LIMIT 50
  `;

  db.all(query, [searchTerm, searchTerm, searchTerm, searchTerm], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get all agents
app.get('/api/agents', (req, res) => {
  db.all('SELECT * FROM agents', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get canned responses
app.get('/api/canned-responses', (req, res) => {
  const { category } = req.query;
  
  let query = 'SELECT * FROM canned_responses';
  const params = [];

  if (category) {
    query += ' WHERE category = ?';
    params.push(category);
  }

  query += ' ORDER BY usage_count DESC, title ASC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Use canned response
app.post('/api/canned-responses/:id/use', (req, res) => {
  db.run(
    'UPDATE canned_responses SET usage_count = usage_count + 1 WHERE id = ?',
    [req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.get('SELECT * FROM canned_responses WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json(row);
      });
    }
  );
});

// Create canned response
app.post('/api/canned-responses', (req, res) => {
  const { title, body, category } = req.body;

  if (!title || !body) {
    return res.status(400).json({ error: 'title and body are required' });
  }

  const id = uuidv4();
  const query = `
    INSERT INTO canned_responses (id, title, body, category, created_at)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(
    query,
    [id, title, body, category || 'general', new Date().toISOString()],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({ id, title, body, category, usage_count: 0 });
    }
  );
});

// Start server
const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║   CS Messaging Backend Server         ║
  ║                                       ║
  ║   🚀 Server running on port ${PORT}     ║
  ║   📡 WebSocket enabled                ║
  ║   🌐 CORS enabled                     ║
  ╚═══════════════════════════════════════╝
  `);
});

module.exports = { app, server, io };