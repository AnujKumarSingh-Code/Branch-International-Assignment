const db = require('../config/database');

const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Customers table
      db.run(`
        CREATE TABLE IF NOT EXISTS customers (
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
      `, (err) => {
        if (err) console.error('Error creating customers table:', err);
        else console.log('✓ Customers table created');
      });

      // Messages table
      db.run(`
        CREATE TABLE IF NOT EXISTS messages (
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
      `, (err) => {
        if (err) console.error('Error creating messages table:', err);
        else console.log('✓ Messages table created');
      });

      // Agents table
      db.run(`
        CREATE TABLE IF NOT EXISTS agents (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT,
          status TEXT DEFAULT 'offline',
          active_conversations INTEGER DEFAULT 0,
          last_active TEXT
        )
      `, (err) => {
        if (err) console.error('Error creating agents table:', err);
        else console.log('✓ Agents table created');
      });

      // Canned responses table
      db.run(`
        CREATE TABLE IF NOT EXISTS canned_responses (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          category TEXT,
          usage_count INTEGER DEFAULT 0,
          created_at TEXT
        )
      `, (err) => {
        if (err) console.error('Error creating canned_responses table:', err);
        else console.log('✓ Canned responses table created');
      });

      // Create indexes for better search performance
      db.run(`CREATE INDEX IF NOT EXISTS idx_messages_customer ON messages(customer_id)`, (err) => {
        if (err) console.error('Error creating index:', err);
      });

      db.run(`CREATE INDEX IF NOT EXISTS idx_messages_urgency ON messages(urgency_level)`, (err) => {
        if (err) console.error('Error creating index:', err);
      });

      db.run(`CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status)`, (err) => {
        if (err) console.error('Error creating index:', err);
      });

      // Seed some default agents
      const defaultAgents = [
        { id: 'agent-1', name: 'Sarah Johnson', email: 'sarah@branch.com' },
        { id: 'agent-2', name: 'Mike Chen', email: 'mike@branch.com' },
        { id: 'agent-3', name: 'Emily Davis', email: 'emily@branch.com' }
      ];

      const insertAgent = db.prepare('INSERT OR IGNORE INTO agents (id, name, email) VALUES (?, ?, ?)');
      defaultAgents.forEach(agent => {
        insertAgent.run(agent.id, agent.name, agent.email);
      });
      insertAgent.finalize();

      // Seed some canned responses
      const cannedResponses = [
        {
          id: 'canned-1',
          title: 'Loan Approval Timeline',
          body: 'Thank you for contacting Branch! Loan applications are typically processed within 24-48 hours. You will receive a notification once your application has been reviewed. Is there anything else I can help you with?',
          category: 'loan_approval'
        },
        {
          id: 'canned-2',
          title: 'Payment Confirmation',
          body: 'Thank you for your payment! Your payment has been received and will be processed within 1-2 business days. You should see the update reflected in your account shortly.',
          category: 'payment'
        },
        {
          id: 'canned-3',
          title: 'Update Account Information',
          body: 'To update your account information, please go to Settings > Profile in the Branch app. If you need assistance with specific changes, please let me know what you would like to update.',
          category: 'account'
        },
        {
          id: 'canned-4',
          title: 'Loan Rejection Explanation',
          body: 'Thank you for applying with Branch. Unfortunately, your loan application was not approved at this time. This decision is based on various factors including credit history and current financial profile. We encourage you to reapply in 30 days.',
          category: 'loan_rejection'
        },
        {
          id: 'canned-5',
          title: 'Payment Extension Request',
          body: 'We understand that sometimes circumstances can make it difficult to make payments on time. Please provide more details about your situation, and we will see what options are available to help you.',
          category: 'payment_extension'
        },
        {
          id: 'canned-6',
          title: 'General Thanks',
          body: 'Thank you for being a valued Branch customer! Is there anything else I can assist you with today?',
          category: 'general'
        }
      ];

      const insertCanned = db.prepare('INSERT OR IGNORE INTO canned_responses (id, title, body, category, created_at) VALUES (?, ?, ?, ?, ?)');
      cannedResponses.forEach(response => {
        insertCanned.run(response.id, response.title, response.body, response.category, new Date().toISOString());
      });
      insertCanned.finalize(() => {
        console.log('✓ Database initialization complete!');
        resolve();
      });
    });
  });
};

if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('\n✓ Database initialized successfully!');
      process.exit(0);
    })
    .catch(err => {
      console.error('Error initializing database:', err);
      process.exit(1);
    });
}

module.exports = initDatabase;