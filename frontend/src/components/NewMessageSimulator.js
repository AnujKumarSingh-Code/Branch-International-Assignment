import React, { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function NewMessageSimulator({ onMessageSent }) {
  const [isOpen, setIsOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [sending, setSending] = useState(false);

  const exampleMessages = [
    { customerId: '999', text: 'URGENT! I need my loan approved immediately!' },
    { customerId: '998', text: 'When will my loan be disbursed? I applied 3 days ago.' },
    { customerId: '997', text: 'Thank you for the quick approval process!' },
    { customerId: '996', text: 'How do I update my phone number on my account?' },
    { customerId: '995', text: 'My payment failed but money was deducted from my account!' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerId || !messageBody) return;

    setSending(true);
    try {
      await axios.post(`${API_URL}/api/messages`, {
        customer_id: customerId,
        message_body: messageBody
      });

      setCustomerId('');
      setMessageBody('');
      setIsOpen(false);
      onMessageSent();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Error sending message');
    } finally {
      setSending(false);
    }
  };

  const handleUseExample = (example) => {
    setCustomerId(example.customerId);
    setMessageBody(example.text);
  };

  return (
    <div className="message-simulator">
      <button 
        className="simulator-toggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '✕' : '✉️'} Simulate Message
      </button>

      {isOpen && (
        <div className="simulator-panel">
          <h4>Simulate Incoming Message</h4>
          <p className="simulator-description">
            Test the real-time messaging by simulating a customer message
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Customer ID:</label>
              <input
                type="text"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                placeholder="Enter customer ID"
                required
              />
            </div>

            <div className="form-group">
              <label>Message:</label>
              <textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="Enter message content..."
                rows={4}
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn-primary"
              disabled={sending}
            >
              {sending ? 'Sending...' : '📤 Send Message'}
            </button>
          </form>

          <div className="example-messages">
            <h5>Quick Examples:</h5>
            {exampleMessages.map((example, index) => (
              <button
                key={index}
                className="example-button"
                onClick={() => handleUseExample(example)}
              >
                {example.text.substring(0, 50)}...
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default NewMessageSimulator;