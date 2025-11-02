import React from 'react';

function CustomerProfile({ customer }) {
  const getCreditScoreColor = (score) => {
    if (score >= 700) return '#22c55e';
    if (score >= 600) return '#eab308';
    return '#ef4444';
  };

  const getLoanStatusBadge = (status) => {
    const badges = {
      active: { label: 'Active Loan', className: 'status-active' },
      paid: { label: 'Paid', className: 'status-paid' },
      overdue: { label: 'Overdue', className: 'status-overdue' },
      none: { label: 'No Loan', className: 'status-none' }
    };
    return badges[status] || badges.none;
  };

  const statusBadge = getLoanStatusBadge(customer.loan_status);

  return (
    <div className="customer-profile">
      <div className="profile-header">
        <div className="profile-avatar">
          {customer.id}
        </div>
        <div className="profile-info">
          <h3>Customer #{customer.id}</h3>
          {customer.name && <p className="customer-name">{customer.name}</p>}
        </div>
      </div>

      <div className="profile-section">
        <h4>Contact Information</h4>
        <div className="profile-field">
          <span className="field-label">📱 Phone:</span>
          <span className="field-value">{customer.phone || 'Not provided'}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">📧 Email:</span>
          <span className="field-value">{customer.email || 'Not provided'}</span>
        </div>
      </div>

      <div className="profile-section">
        <h4>Loan Information</h4>
        <div className="profile-field">
          <span className="field-label">Status:</span>
          <span className={`field-value ${statusBadge.className}`}>
            {statusBadge.label}
          </span>
        </div>
        <div className="profile-field">
          <span className="field-label">Total Loans:</span>
          <span className="field-value">{customer.total_loans || 0}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">Defaulted:</span>
          <span className="field-value">{customer.defaulted_loans || 0}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">Credit Score:</span>
          <span 
            className="field-value credit-score"
            style={{ color: getCreditScoreColor(customer.credit_score) }}
          >
            {customer.credit_score || 'N/A'}
          </span>
        </div>
      </div>

      <div className="profile-section">
        <h4>Activity</h4>
        <div className="profile-field">
          <span className="field-label">Total Messages:</span>
          <span className="field-value">{customer.total_messages || 0}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">Unread Messages:</span>
          <span className="field-value">{customer.unread_messages || 0}</span>
        </div>
        <div className="profile-field">
          <span className="field-label">Last Activity:</span>
          <span className="field-value">
            {customer.last_activity ? 
              new Date(customer.last_activity).toLocaleDateString() : 
              'N/A'
            }
          </span>
        </div>
      </div>

      <div className="profile-actions">
        <button className="btn-outline">View Full History</button>
        <button className="btn-outline">View External Profile</button>
      </div>
    </div>
  );
}

export default CustomerProfile;