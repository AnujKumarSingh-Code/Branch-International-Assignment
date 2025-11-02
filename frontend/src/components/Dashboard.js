import React from 'react';

function Dashboard({ stats }) {
  if (!stats) {
    return <div className="dashboard">Loading stats...</div>;
  }

  return (
    <div className="dashboard">
      <h3>📊 Dashboard</h3>
      
      <div className="stat-card">
        <div className="stat-label">Total Messages</div>
        <div className="stat-value">{stats.total}</div>
      </div>

      <div className="stat-grid">
        <div className="stat-item">
          <span className="stat-icon">📬</span>
          <div>
            <div className="stat-number">{stats.unread}</div>
            <div className="stat-title">Unread</div>
          </div>
        </div>

        <div className="stat-item">
          <span className="stat-icon">⏳</span>
          <div>
            <div className="stat-number">{stats.in_progress}</div>
            <div className="stat-title">In Progress</div>
          </div>
        </div>

        <div className="stat-item">
          <span className="stat-icon">✅</span>
          <div>
            <div className="stat-number">{stats.resolved}</div>
            <div className="stat-title">Resolved</div>
          </div>
        </div>
      </div>

      <div className="urgency-stats">
        <h4>Urgency Levels</h4>
        <div className="urgency-item critical">
          <span className="urgency-dot"></span>
          <span className="urgency-label">Critical</span>
          <span className="urgency-count">{stats.critical}</span>
        </div>
        <div className="urgency-item high">
          <span className="urgency-dot"></span>
          <span className="urgency-label">High</span>
          <span className="urgency-count">{stats.high}</span>
        </div>
        <div className="urgency-item medium">
          <span className="urgency-dot"></span>
          <span className="urgency-label">Medium</span>
          <span className="urgency-count">{stats.medium}</span>
        </div>
        <div className="urgency-item low">
          <span className="urgency-dot"></span>
          <span className="urgency-label">Low</span>
          <span className="urgency-count">{stats.low}</span>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;