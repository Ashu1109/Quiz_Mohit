import { Platform } from 'react-native';

// Update this URL based on your environment
// For iOS Simulator: http://localhost:3000/api
// For Android Emulator: http://10.0.2.2:3000/api
// For Physical Device: http://YOUR_COMPUTER_IP:3000/api

const getApiUrl = () => {
  // Use deployed backend for all environments
  return 'https://quiz-backend-0w5l.onrender.com/api';

  // Uncomment below for local development
  /*
  if (!__DEV__) {
    return 'https://quiz-backend-0w5l.onrender.com/api';
  }

  // Development mode
  if (Platform.OS === 'android') {
    // For Android Emulator, use 10.0.2.2
    // For Physical Android Device, use your computer's IP
    return 'http://192.168.22.152:3000/api';
  }

  // For iOS Simulator and iOS Physical Device
  return 'http://192.168.22.152:3000/api';
  */
};

export const API_BASE_URL = getApiUrl();

export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  GOOGLE_AUTH: '/auth/google',
  ME: '/auth/me',

  // Chat
  CONVERSATIONS: '/chat/conversations',
  MESSAGES: '/chat/messages',

  // Quiz
  QUIZZES: '/quiz',
  QUIZ_START: (id) => `/quiz/${id}/start`,
  QUIZ_SUBMIT: '/quiz/submit',
  QUIZ_HISTORY: '/quiz/history/me',
  QUIZ_ATTEMPT: (id) => `/quiz/attempts/${id}`,

  // Analytics
  ANALYTICS: '/analytics',
  ANALYTICS_GRAPH: '/analytics/graph',
  ANALYTICS_SUBJECTS: '/analytics/subjects',
};
