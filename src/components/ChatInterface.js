import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import MessageList from './MessageList';
import InputArea from './InputArea';

function ChatInterface({ session, onSessionUpdate, isSidebarOpen, onToggleSidebar }) {
  const { sessionId } = useParams();
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const messagesEndRef = useRef(null);

  const previousSessionId = useRef(null);

  // Load messages only when sessionId changes
  useEffect(() => {
    if (previousSessionId.current !== sessionId) {
      setMessages(session?.messages || []);
      previousSessionId.current = sessionId;
    }
  }, [sessionId, session]);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto"
    });
  };

  // Send message handler
  const handleSendMessage = async (question) => {
    const cleanQuestion = question.trim();
    if (!cleanQuestion || isLoading) return;

    const userMessage = {
      id: `temp_${Date.now()}`,
      type: 'user',
      content: cleanQuestion,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    const controller = new AbortController();

    try {
      const response = await fetch(`/api/chat/${sessionId}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: cleanQuestion }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();
      setMessages(prev => [...prev, data.message]);

      onSessionUpdate?.();
    } catch (error) {
      console.error('Error sending message:', error);

      // Mark failed messages instead of removing
      setMessages(prev =>
        prev.map(msg =>
          msg.id === userMessage.id ? { ...msg, status: "error" } : msg
        )
      );
    } finally {
      setIsLoading(false);
    }

    return () => controller.abort();
  };

  // Feedback handler
  const handleFeedback = async (messageId, feedback) => {
    // Optimistic UI update
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId ? { ...msg, feedback } : msg
      )
    );

    try {
      await fetch(`/api/messages/${messageId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback }),
      });
    } catch (error) {
      console.error('Error updating feedback:', error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">

      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-4">
         

          <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
            {session?.title || 'Chat'}
          </h1>
        </div>

        
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <MessageList
          messages={messages}
          isLoading={isLoading}
          onFeedback={handleFeedback}
        />
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <InputArea onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
}

export default ChatInterface;
