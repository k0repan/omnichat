// frontend/src/config.js
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://localhost:8000/api';

// WebSocket URL for real-time updates
export const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:8000/ws';

// Pagination settings
export const MESSAGES_PER_PAGE = 50;
export const TICKETS_PER_PAGE = 20;

// Default settings
export const DEFAULT_SETTINGS = {
  autoRefreshInterval: 5000, // 5 seconds
  messageSound: true,
  notificationSound: true,
  theme: 'light'
};