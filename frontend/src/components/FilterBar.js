import React from 'react';

function FilterBar({ filters, onChange }) {
  const handleStatusChange = (e) => {
    onChange({ ...filters, status: e.target.value });
  };

  const handleUrgencyChange = (e) => {
    onChange({ ...filters, urgency: e.target.value });
  };

  const clearFilters = () => {
    onChange({ status: '', urgency: '', search: '' });
  };

  const hasActiveFilters = filters.status || filters.urgency || filters.search;

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <label htmlFor="status-filter">Status:</label>
        <select
          id="status-filter"
          value={filters.status}
          onChange={handleStatusChange}
          className="filter-select"
        >
          <option value="">All</option>
          <option value="unread">Unread</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="urgency-filter">Urgency:</label>
        <select
          id="urgency-filter"
          value={filters.urgency}
          onChange={handleUrgencyChange}
          className="filter-select"
        >
          <option value="">All</option>
          <option value="critical">🔴 Critical</option>
          <option value="high">🟠 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>
      </div>

      {hasActiveFilters && (
        <button className="clear-filters" onClick={clearFilters}>
          Clear Filters
        </button>
      )}
    </div>
  );
}

export default FilterBar;