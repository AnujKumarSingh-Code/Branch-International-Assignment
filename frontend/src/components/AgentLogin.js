import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function AgentLogin({ onLogin }) {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/agents`);
      setAgents(response.data);
    } catch (error) {
      console.error('Error fetching agents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (agent) => {
    onLogin(agent);
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>🌿 Branch CS Messaging</h1>
        <h2>Select Your Agent Profile</h2>
        
        {loading ? (
          <div className="loading">Loading agents...</div>
        ) : (
          <div className="agent-list">
            {agents.map(agent => (
              <button
                key={agent.id}
                className="agent-card"
                onClick={() => handleLogin(agent)}
              >
                <div className="agent-avatar">
                  {agent.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="agent-details">
                  <div className="agent-name">{agent.name}</div>
                  <div className="agent-email">{agent.email}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        <p className="login-note">
          Note: This is a demo application. No authentication is required.
        </p>
      </div>
    </div>
  );
}

export default AgentLogin;