// frontend/src/contexts/TicketContext.jsx
import React, { createContext, useState, useContext, useCallback } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const TicketContext = createContext({});

export const useTickets = () => useContext(TicketContext);

export const TicketProvider = ({ children }) => {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchTickets = useCallback(async (status = 'active') => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/tickets?status=${status}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTickets(response.data);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTicketMessages = useCallback(async (ticketId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/tickets/${ticketId}/messages`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      return [];
    }
  }, []);

  const sendMessage = useCallback(async (ticketId, text) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/tickets/${ticketId}/messages`, {
        text
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }, []);

  const updateTicketStatus = useCallback(async (ticketId, status) => {
    try {
      await axios.patch(`${API_BASE_URL}/tickets/${ticketId}`, {
        status
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      setTickets(prev => prev.map(ticket => 
        ticket.id === ticketId ? { ...ticket, status } : ticket
      ));
    } catch (error) {
      console.error('Failed to update ticket:', error);
    }
  }, []);

  return (
    <TicketContext.Provider value={{
      tickets,
      selectedTicket,
      setSelectedTicket,
      loading,
      fetchTickets,
      fetchTicketMessages,
      sendMessage,
      updateTicketStatus
    }}>
      {children}
    </TicketContext.Provider>
  );
};