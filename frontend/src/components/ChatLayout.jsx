// frontend/src/components/ChatLayout.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTickets } from '../contexts/TicketContext';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import axios from 'axios';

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
  const [newMessage, setNewMessage] = useState('');
  const [activeTab, setActiveTab] = useState('active');
  const messagesEndRef = useRef(null);
  const [pollingInterval, setPollingInterval] = useState(null);

  useEffect(() => {
    fetchTickets(activeTab);
    
    const interval = setInterval(() => {
      fetchTickets(activeTab);
      if (selectedTicket) {
        refreshMessages();
      }
    }, 5000);
    
    setPollingInterval(interval);
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab, fetchTickets]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const refreshMessages = useCallback(async () => {
    if (selectedTicket) {
      const freshMessages = await fetchTicketMessages(selectedTicket.id);
      setMessages(freshMessages);
    }
  }, [selectedTicket, fetchTicketMessages]);

  const handleTicketSelect = useCallback(async (ticket) => {
    setSelectedTicket(ticket);
    const ticketMessages = await fetchTicketMessages(ticket.id);
    setMessages(ticketMessages);
  }, [setSelectedTicket, fetchTicketMessages]);

  const handleSendMessage = useCallback(async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedTicket) return;

    try {
      const sentMessage = await sendMessage(selectedTicket.id, newMessage);
      setMessages(prev => [...prev, sentMessage]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  }, [newMessage, selectedTicket, sendMessage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getMessengerIcon = (messenger) => {
    switch(messenger) {
      case 'telegram': return '📱';
      case 'whatsapp': return '💬';
      case 'vk': return '🔵';
      default: return '💬';
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-gray-800">Support Omnichat</h1>
            <div className="text-sm text-gray-600">
              Operator: <span className="font-semibold">{operator?.full_name}</span>
            </div>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Ticket List */}
        <div className="w-1/3 border-r bg-white overflow-y-auto">
          <div className="p-4 border-b">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('active')}
                className={`flex-1 py-2 px-4 rounded-lg ${activeTab === 'active' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
              >
                Active ({tickets.filter(t => t.status === 'active').length})
              </button>
              <button
                onClick={() => setActiveTab('closed')}
                className={`flex-1 py-2 px-4 rounded-lg ${activeTab === 'closed' ? 'bg-gray-500 text-white' : 'bg-gray-100'}`}
              >
                Closed
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-4 text-center">Loading tickets...</div>
          ) : (
            <div className="divide-y">
              {tickets
                .filter(ticket => ticket.status === activeTab || (activeTab === 'closed' && ticket.status !== 'active'))
                .map(ticket => (
                  <div
                    key={ticket.id}
                    onClick={() => handleTicketSelect(ticket)}
                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                      selectedTicket?.id === ticket.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{getMessengerIcon(ticket.messenger)}</span>
                        <span className="font-semibold text-gray-800">{ticket.user?.full_name}</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {format(new Date(ticket.updated_at), 'HH:mm', { locale: ru })}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 truncate">
                      <span className="font-medium">{ticket.problem_type}</span>
                    </div>
                    <div className="mt-2 flex justify-between items-center">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        ticket.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {ticket.status}
                      </span>
                      <span className="text-xs text-gray-500">
                        ID: {ticket.id}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Right Side - Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedTicket ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b px-6 py-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {selectedTicket.user?.full_name}
                      <span className="ml-2 text-lg">{getMessengerIcon(selectedTicket.messenger)}</span>
                    </h2>
                    <div className="text-sm text-gray-600">
                      Phone: {selectedTicket.user?.phone} • {selectedTicket.problem_type}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {selectedTicket.status === 'active' && (
                      <button
                        onClick={() => updateTicketStatus(selectedTicket.id, 'closed')}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Close Ticket
                      </button>
                    )}
                    {selectedTicket.status === 'closed' && (
                      <button
                        onClick={() => updateTicketStatus(selectedTicket.id, 'active')}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        Reopen Ticket
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.is_operator ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] rounded-lg p-4 ${
                        message.is_operator 
                          ? 'bg-blue-500 text-white rounded-br-none' 
                          : 'bg-white border rounded-bl-none'
                      }`}>
                        <div className="text-sm">{message.text}</div>
                        <div className={`text-xs mt-1 ${
                          message.is_operator ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {format(new Date(message.created_at), 'HH:mm', { locale: ru })}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Message Input */}
              <div className="bg-white border-t p-4">
                <form onSubmit={handleSendMessage} className="flex space-x-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={selectedTicket.status === 'closed'}
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim() || selectedTicket.status === 'closed'}
                    className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Send
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <div className="text-5xl mb-4">💬</div>
                <h3 className="text-xl font-semibold mb-2">No ticket selected</h3>
                <p>Select a ticket from the list to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatLayout;