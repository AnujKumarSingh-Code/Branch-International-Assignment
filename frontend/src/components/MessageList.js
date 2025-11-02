import React from 'react';
import { formatDistanceToNow } from 'date-fns';

function MessageList({ messages, selectedMessage, onSelectMessage, loading }) {
  const getUrgencyColor = (level) => {
    const colors = {
      critical: '#ef4444',
      high: '#f97316',
      medium: '#eab308',
      low: '#22c55e'
    };
    return colors[level] || '#gray';
  };

  const getStatusBadge = (status) => {
    const badges = {
      unread: { label: 'New', className: 'status-unread' },
      in_progress: { label: 'In Progress', className: 'status-progress' },
      resolved: { label: 'Resolved', className: 'status-resolved' }
    };
    return badges[status] || badges.unread;
  };

  const truncateText = (text, maxLength = 80) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="message-list">
        <div className="loading-messages">
          <div className="spinner"></div>
          <p>Loading messages...</p>
        </div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="message-list">
        <div className="no-messages">
          <p>📭 No messages found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list">
      <div className="message-list-header">
        <h3>Messages ({messages.length})</h3>
      </div>

      <div className="messages-container">
        {messages.map(message => {
          const statusBadge = getStatusBadge(message.status);
          const isSelected = selectedMessage?.id === message.id;

          return (
            <div
              key={message.id}
              className={`message-item ${isSelected ? 'selected' : ''} ${message.status}`}
              onClick={() => onSelectMessage(message)}
            >
              <div className="message-header">
                <div className="message-meta">
                  <span className="customer-id">
                    👤 Customer #{message.customer_id}
                  </span>
                  <span className="message-time">
                    {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                  </span>
                </div>
                <div className="message-badges">
                  <span className={`status-badge ${statusBadge.className}`}>
                    {statusBadge.label}
                  </span>
                </div>
              </div>

              <div className="message-body">
                {truncateText(message.message_body)}
              </div>

              <div className="message-footer">
                <div className="urgency-indicator">
                  <span
                    className="urgency-dot"
                    style={{ backgroundColor: getUrgencyColor(message.urgency_level) }}
                  ></span>
                  <span className="urgency-text">
                    {message.urgency_level} urgency
                  </span>
                  <span className="urgency-score">
                    ({Math.round(message.urgency_score)})
                  </span>
                </div>
                {message.category && (
                  <span className="category-tag">
                    {message.category.replace(/_/g, ' ')}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MessageList;