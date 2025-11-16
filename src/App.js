import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import SidePanel from './components/SidePanel';
import ChatInterface from './components/ChatInterface';
import LandingPage from './components/LandingPage';
import ThemeProvider from './context/ThemeContext';
import './App.css';

// Utilities
function generateSessionTitle() {
  const titles = ['New Chat', 'Random Session', 'My Conversation', 'Quick Chat'];
  return titles[Math.floor(Math.random() * titles.length)];
}

function getRandomAnswer() {
  const answers = [
    'Hello!',
    'How can I help you?',
    'This is a random response.',
    'Nice to meet you!'
  ];
  return answers[Math.floor(Math.random() * answers.length)];
}

function AppContent() {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const { sessionId } = useParams();

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    if (sessionId) {
      fetchSessionHistory(sessionId);
    } else {
      setCurrentSession(null);
    }
  }, [sessionId]);

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/sessions');
      const data = await response.json();
      setSessions(data.sessions || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchSessionHistory = async (id) => {
    try {
      const response = await fetch(`/api/sessions/${id}`);
      const data = await response.json();
      setCurrentSession(data.session);
    } catch (error) {
      console.error('Error fetching session history:', error);
    }
  };

  const handleSessionCreated = async () => {
    const newSession = {
      sessionId: Date.now().toString(),
      title: generateSessionTitle(),
      messages: [{ text: getRandomAnswer(), sender: 'bot' }]
    };

    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSession)
      });

      await fetchSessions();
      navigate(`/chat/${newSession.sessionId}`);
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const handleDeleteSession = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this session?');
    if (!confirmDelete) return;

    try {
      await fetch(`/api/sessions/${id}`, { method: 'DELETE' });

      setSessions(prev => prev.filter(session => session.sessionId !== id));

      if (currentSession?.sessionId === id) setCurrentSession(null);
      if (sessionId === id) navigate('/');
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  };

  const handleNewChat = () => {
    navigate('/');
    setCurrentSession(null);
  };

  const handleSessionClick = (id) => {
    navigate(`/chat/${id}`);
  };

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden">
        <SidePanel
          sessions={sessions}
          isOpen={isSidebarOpen}
          onToggle={toggleSidebar}
          onNewChat={handleNewChat}
          onSessionClick={handleSessionClick}
          onDeleteSession={handleDeleteSession} // Pass delete function
          currentSessionId={sessionId}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Routes>
            <Route
              path="/"
              element={
                <LandingPage
                  onSessionCreated={handleSessionCreated}
                  isSidebarOpen={isSidebarOpen}
                  onToggleSidebar={toggleSidebar}
                />
              }
            />
            <Route
              path="/chat/:sessionId"
              element={
                <ChatInterface
                  session={currentSession}
                  onSessionUpdate={fetchSessions}
                  isSidebarOpen={isSidebarOpen}
                  onToggleSidebar={toggleSidebar}
                />
              }
            />
          </Routes>
        </div>
      </div>
    </ThemeProvider>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
