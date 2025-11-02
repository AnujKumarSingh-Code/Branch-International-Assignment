import React, { useState } from 'react';

function SearchBar({ value, onChange, onSearch }) {
  const [localValue, setLocalValue] = useState(value);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    onChange(newValue);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  const handleClear = () => {
    setLocalValue('');
    onChange('');
    onSearch();
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="🔍 Search messages, customers, or content..."
        value={localValue}
        onChange={handleChange}
        className="search-input"
      />
      {localValue && (
        <button
          type="button"
          className="clear-button"
          onClick={handleClear}
        >
          ✕
        </button>
      )}
      <button type="submit" className="search-button">
        Search
      </button>
    </form>
  );
}

export default SearchBar;