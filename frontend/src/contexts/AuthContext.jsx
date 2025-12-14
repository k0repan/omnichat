// frontend/src/contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [operator, setOperator] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchOperatorData();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchOperatorData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/operators/me`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setOperator(response.data);
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/operators/login`, {
        username,
        password
      });
      
      localStorage.setItem('token', response.data.token);
      setOperator(response.data.operator);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Login failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setOperator(null);
  };

  return (
    <AuthContext.Provider value={{
      operator,
      isAuthenticated: !!operator,
      loading,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};