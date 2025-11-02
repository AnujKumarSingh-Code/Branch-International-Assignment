const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { analyzeMessage } = require('../utils/urgencydetection');

async function seedMessages() {
  const csvPath = path.join(__dirname, '../../data/GeneralistRails_Project_MessageData.csv');
  
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV file not found at: ${csvPath}`);
    console.log('Please place the CSV file in the data/ directory');
    return;
  }

  const messages = [];
  const customers = new Map();

  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        const customerId = parseInt(row['User ID']);
        const timestamp = row['Timestamp (UTC)'];
        const messageBody = row['Message Body'];

        // Track unique customers
        if (!customers.has(customerId)) {
          customers.set(customerId, {
            id: customerId,
            total_messages: 0,
            first_message: timestamp,
            last_message: timestamp
          });
        }

        const customer = customers.get(customerId);
        customer.total_messages++;
        customer.last_message = timestamp;

        // Create message object
        const message = {
          id: uuidv4(),
          customer_id: customerId,
          message_body: messageBody,
          timestamp: timestamp,
          status: 'unread'
        };

        messages.push(message);
      })
      .on('end', () => {
        console.log(`\n📊 Parsed ${messages.length} messages from ${customers.size} customers`);
        
        // Analyze urgency for all messages
        console.log('🔍 Analyzing message urgency...');
        const analyzedMessages = messages.map(msg => analyzeMessage(msg));

        // Insert customers first
        console.log('💾 Inserting customers...');
        const insertCustomer = db.prepare(`
          INSERT OR REPLACE INTO customers (id, total_loans, registration_date, last_activity)
          VALUES (?, ?, ?, ?)
        `);

        customers.forEach((customer) => {
          const totalLoans = Math.floor(Math.random() * 5); // Random for demo
          insertCustomer.run(
            customer.id,
            totalLoans,
            customer.first_message,
            customer.last_message
          );
        });
        insertCustomer.finalize();

        console.log(`✓ Inserted ${customers.size} customers`);

        // Insert messages
        console.log('💾 Inserting messages...');
        const insertMessage = db.prepare(`
          INSERT INTO messages (
            id, customer_id, message_body, timestamp, 
            urgency_score, urgency_level, category, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        let count = 0;
        analyzedMessages.forEach((msg) => {
          insertMessage.run(
            msg.id,
            msg.customer_id,
            msg.message_body,
            msg.timestamp,
            msg.urgency_score,
            msg.urgency_level,
            msg.category,
            msg.status,
            (err) => {
              if (err) console.error('Error inserting message:', err);
              count++;
            }
          );
        });

        insertMessage.finalize(() => {
          console.log(`✓ Inserted ${count} messages`);
          
          // Print urgency statistics
          const urgencyStats = {
            critical: analyzedMessages.filter(m => m.urgency_level === 'critical').length,
            high: analyzedMessages.filter(m => m.urgency_level === 'high').length,
            medium: analyzedMessages.filter(m => m.urgency_level === 'medium').length,
            low: analyzedMessages.filter(m => m.urgency_level === 'low').length
          };

          console.log('\n📈 Urgency Distribution:');
          console.log(`   🔴 Critical: ${urgencyStats.critical}`);
          console.log(`   🟠 High: ${urgencyStats.high}`);
          console.log(`   🟡 Medium: ${urgencyStats.medium}`);
          console.log(`   🟢 Low: ${urgencyStats.low}`);
          console.log('\n✅ Database seeding complete!\n');
          
          resolve();
        });
      })
      .on('error', reject);
  });
}

if (require.main === module) {
  seedMessages()
    .then(() => {
      process.exit(0);
    })
    .catch(err => {
      console.error('Error seeding database:', err);
      process.exit(1);
    });
}

module.exports = seedMessages;