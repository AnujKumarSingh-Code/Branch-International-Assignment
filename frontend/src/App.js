import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import MessageList from './components/MessageList';
import MessageDetail from './components/MessageDetail';
import CustomerProfile from './components/CustomerProfile';
import SearchBar from './components/SearchBar';
import FilterBar from './components/FilterBar';
import AgentLogin from './components/AgentLogin';
import NewMessageSimulator from './components/NewMessageSimulator';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';

function App() {
  const [socket, setSocket] = useState(null);
  const [currentAgent, setCurrentAgent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    urgency: '',
    search: ''
  });
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Initialize socket connection
  useEffect(() => {
    const socketConnection = io(SOCKET_URL);
    setSocket(socketConnection);

    socketConnection.on('connect', () => {
      console.log('Connected to server');
    });

    socketConnection.on('new-message', (message) => {
      setMessages(prev => [message, ...prev]);
      showNotification('New message received!', 'info');
      playNotificationSound();
    });

    socketConnection.on('message-updated', (updatedMessage) => {
      setMessages(prev => 
        prev.map(msg => msg.id === updatedMessage.id ? updatedMessage : msg)
      );
      if (selectedMessage?.id === updatedMessage.id) {
        setSelectedMessage(updatedMessage);
      }
    });

    socketConnection.on('message-responded', (respondedMessage) => {
      setMessages(prev =>
        prev.map(msg => msg.id === respondedMessage.id ? respondedMessage : msg)
      );
      if (selectedMessage?.id === respondedMessage.id) {
        setSelectedMessage(respondedMessage);
      }
    });

    return () => socketConnection.disconnect();
  }, []);

  // Fetch initial data
  useEffect(() => {
    if (currentAgent) {
      fetchMessages();
      fetchStats();
    }
  }, [currentAgent, filters]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.urgency) params.append('urgency', filters.urgency);
      if (filters.search) params.append('search', filters.search);

      const response = await axios.get(`${API_URL}/api/messages?${params}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
      showNotification('Error fetching messages', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/messages/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleAgentLogin = (agent) => {
    setCurrentAgent(agent);
    if (socket) {
      socket.emit('agent-login', agent);
    }
  };

  const handleMessageSelect = async (message) => {
    setSelectedMessage(message);
    
    // Fetch customer details
    try {
      const response = await axios.get(`${API_URL}/api/customers/${message.customer_id}`);
      setSelectedCustomer(response.data);
    } catch (error) {
      console.error('Error fetching customer:', error);
    }

    // Mark as in progress if unread
    if (message.status === 'unread') {
      try {
        await axios.patch(`${API_URL}/api/messages/${message.id}`, {
          status: 'in_progress',
          assigned_to: currentAgent.id
        });
      } catch (error) {
        console.error('Error updating message status:', error);
      }
    }
  };

  const handleSendResponse = async (messageId, responseBody) => {
    try {
      await axios.post(`${API_URL}/api/messages/${messageId}/respond`, {
        response_body: responseBody,
        agent_id: currentAgent.id
      });
      showNotification('Response sent successfully!', 'success');
      fetchMessages();
    } catch (error) {
      console.error('Error sending response:', error);
      showNotification('Error sending response', 'error');
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const playNotificationSound = () => {
    // Simple beep using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  if (!currentAgent) {
    return <AgentLogin onLogin={handleAgentLogin} />;
  }

  return (
    <div className="App">
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}

      <header className="app-header">
        <h1>🌿 Branch CS Messaging</h1>
        <div className="agent-info">
          <span>👤 {currentAgent.name}</span>
          <span className="status-indicator online"></span>
        </div>
      </header>

      <div className="app-container">
        <div className="sidebar">
          <Dashboard stats={stats} />
          <NewMessageSimulator onMessageSent={fetchMessages} />
        </div>

        <div className="main-content">
          <div className="toolbar">
            <SearchBar 
              value={filters.search}
              onChange={(value) => setFilters({ ...filters, search: value })}
              onSearch={fetchMessages}
            />
            <FilterBar
              filters={filters}
              onChange={setFilters}
            />
          </div>

          <div className="content-grid">
            <MessageList
              messages={messages}
              selectedMessage={selectedMessage}
              onSelectMessage={handleMessageSelect}
              loading={loading}
            />

            <div className="detail-panel">
              {selectedMessage ? (
                <>
                  <MessageDetail
                    message={selectedMessage}
                    onSendResponse={handleSendResponse}
                    currentAgent={currentAgent}
                  />
                  {selectedCustomer && (
                    <CustomerProfile customer={selectedCustomer} />
                  )}
                </>
              ) : (
                <div className="no-selection">
                  <p>Select a message to view details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;