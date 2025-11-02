import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function MessageDetail({ message, onSendResponse, currentAgent }) {
  const [responseText, setResponseText] = useState('');
  const [cannedResponses, setCannedResponses] = useState([]);
  const [showCanned, setShowCanned] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchCannedResponses();
  }, [message.category]);

  const fetchCannedResponses = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/canned-responses`, {
        params: { category: message.category }
      });
      setCannedResponses(response.data);
    } catch (error) {
      console.error('Error fetching canned responses:', error);
    }
  };

  const handleUseCanned = async (canned) => {
    setResponseText(canned.body);
    setShowCanned(false);
    
    // Track usage
    try {
      await axios.post(`${API_URL}/api/canned-responses/${canned.id}/use`);
    } catch (error) {
      console.error('Error tracking canned response usage:', error);
    }
  };

  const handleSend = async () => {
    if (!responseText.trim()) return;

    setSending(true);
    try {
      await onSendResponse(message.id, responseText);
      setResponseText('');
    } catch (error) {
      console.error('Error sending response:', error);
    } finally {
      setSending(false);
    }
  };

  const getUrgencyColor = (level) => {
    const colors = {
      critical: '#ef4444',
      high: '#f97316',
      medium: '#eab308',
      low: '#22c55e'
    };
    return colors[level] || '#gray';
  };

  return (
    <div className="message-detail">
      <div className="message-detail-header">
        <h3>Message Details</h3>
        <div
          className="urgency-badge"
          style={{ backgroundColor: getUrgencyColor(message.urgency_level) }}
        >
          {message.urgency_level.toUpperCase()} URGENCY
        </div>
      </div>

      <div className="message-info">
        <div className="info-row">
          <span className="info-label">Customer ID:</span>
          <span className="info-value">#{message.customer_id}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Timestamp:</span>
          <span className="info-value">
            {format(new Date(message.timestamp), 'PPpp')}
          </span>
        </div>
        <div className="info-row">
          <span className="info-label">Category:</span>
          <span className="info-value category-badge">
            {message.category?.replace(/_/g, ' ') || 'Uncategorized'}
          </span>
        </div>
        <div className="info-row">
          <span className="info-label">Urgency Score:</span>
          <span className="info-value">{Math.round(message.urgency_score)}/100</span>
        </div>
        <div className="info-row">
          <span className="info-label">Status:</span>
          <span className={`info-value status-${message.status}`}>
            {message.status.replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      <div className="message-content">
        <h4>Customer Message</h4>
        <div className="message-bubble customer-message">
          {message.message_body}
        </div>
      </div>

      {message.response_body && (
        <div className="message-content">
          <h4>Agent Response</h4>
          <div className="message-bubble agent-message">
            {message.response_body}
          </div>
          <div className="response-meta">
            Responded by {message.assigned_to} at {format(new Date(message.responded_at), 'PPpp')}
          </div>
        </div>
      )}

      {message.status !== 'resolved' && (
        <div className="response-section">
          <div className="response-header">
            <h4>Send Response</h4>
            <button
              className="canned-button"
              onClick={() => setShowCanned(!showCanned)}
            >
              📝 Canned Responses ({cannedResponses.length})
            </button>
          </div>

          {showCanned && (
            <div className="canned-responses">
              {cannedResponses.map(canned => (
                <div
                  key={canned.id}
                  className="canned-item"
                  onClick={() => handleUseCanned(canned)}
                >
                  <div className="canned-title">{canned.title}</div>
                  <div className="canned-preview">{canned.body.substring(0, 100)}...</div>
                  <div className="canned-stats">
                    Used {canned.usage_count} times
                  </div>
                </div>
              ))}
            </div>
          )}

          <textarea
            className="response-input"
            placeholder="Type your response here..."
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            rows={6}
          />

          <div className="response-actions">
            <button
              className="btn-primary"
              onClick={handleSend}
              disabled={!responseText.trim() || sending}
            >
              {sending ? 'Sending...' : '📤 Send Response'}
            </button>
            <button
              className="btn-secondary"
              onClick={() => setResponseText('')}
              disabled={sending}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MessageDetail;