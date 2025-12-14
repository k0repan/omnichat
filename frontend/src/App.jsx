import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import TicketList from './components/TicketList';
import ChatWindow from './components/ChatWindow';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TicketProvider, useTickets } from './contexts/TicketContext';
import { API_BASE_URL } from './config';

const ChatLayout = () => {
  const { operator, logout } = useAuth();
  const { 
    tickets, 
    selectedTicket, 
    setSelectedTicket, 
    loading, 
    fetchTickets,
    fetchTicketMessages,
    sendMessage,
    updateTicketStatus
  } = useTickets();
  
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('active');
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messagePage, setMessagePage] = useState(1);

  useEffect(() => {
    fetchTickets(activeTab);
    
    const interval = setInterval(() => {
      fetchTickets(activeTab);
      if (selectedTicket) {
        refreshMessages();
      }
    }, 3000);
    
    return () => clearInterval(interval);
  }, [activeTab, fetchTickets]);

  const refreshMessages = useCallback(async () => {
    if (!selectedTicket) return;
    
    try {
      const freshMessages = await fetchTicketMessages(selectedTicket.id);
      setMessages(freshMessages);
    } catch (error) {
      console.error('Failed to refresh messages:', error);
    }
  }, [selectedTicket, fetchTicketMessages]);

  const handleSelectTicket = useCallback(async (ticket) => {
    setSelectedTicket(ticket);
    setMessages([]);
    setMessagePage(1);
    setHasMoreMessages(true);
    
    const ticketMessages = await fetchTicketMessages(ticket.id);
    setMessages(ticketMessages);
  }, [setSelectedTicket, fetchTicketMessages]);

  const handleSendMessage = useCallback(async (messageText) => {
    if (!selectedTicket) return;
    
    try {
      const sentMessage = await sendMessage(selectedTicket.id, messageText);
      setMessages(prev => [...prev, { ...sentMessage, is_operator: true }]);
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message. Please try again.');
    }
  }, [selectedTicket, sendMessage]);

  const handleLoadMoreMessages = useCallback(async () => {
    if (!selectedTicket || isLoadingMessages || !hasMoreMessages) return;
    
    setIsLoadingMessages(true);
    try {
      // TODO: Implement pagination API
      const nextPage = messagePage + 1;
      // const olderMessages = await fetchTicketMessages(selectedTicket.id, nextPage);
      // if (olderMessages.length === 0) {
      //   setHasMoreMessages(false);
      // } else {
      //   setMessages(prev => [...olderMessages, ...prev]);
      //   setMessagePage(nextPage);
      // }
    } catch (error) {
      console.error('Failed to load more messages:', error);
    } finally {
      setIsLoadingMessages(false);
    }
  }, [selectedTicket, isLoadingMessages, hasMoreMessages, messagePage]);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b shadow-sm px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-gray-800">Support Omnichat</h1>
            <div className="text-sm text-gray-600">
              Operator: <span className="font-semibold">{operator?.full_name}</span>
              <span className="mx-2">•</span>
              Max tickets: <span className="font-semibold">{operator?.max_concurrent_tickets || 5}</span>
            </div>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Logout ({operator?.username})
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        <TicketList
          tickets={tickets}
          selectedTicket={selectedTicket}
          onSelectTicket={handleSelectTicket}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          loading={loading}
        />
        
        <ChatWindow
          selectedTicket={selectedTicket}
          messages={messages}
          onSendMessage={handleSendMessage}
          onUpdateTicketStatus={updateTicketStatus}
          onLoadMoreMessages={handleLoadMoreMessages}
          hasMoreMessages={hasMoreMessages}
          isLoadingMessages={isLoadingMessages}
        />
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <TicketProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<PrivateRoute><ChatLayout /></PrivateRoute>} />
          </Routes>
        </Router>
      </TicketProvider>
    </AuthProvider>
  );
}

function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Loading operator panel...</p>
        </div>
      </div>
    );
  }
  
  // return isAuthenticated ? children : <Navigate to="/login" />;
  return children;
}

export default App;