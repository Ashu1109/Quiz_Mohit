# Quiz App with Chat & Analytics

A full-stack React Native Expo app with Express.js backend featuring authentication, ChatGPT-like chat, quiz system, and analytics.

## Project Structure

```
quiz/
├── backend/          # Express.js + Prisma + PostgreSQL
├── frontend/         # React Native Expo
└── README.md
```

## Backend Setup (✅ COMPLETED)

### Features Implemented:
- ✅ Express.js server with Prisma ORM
- ✅ PostgreSQL database schema
- ✅ JWT authentication
- ✅ Email/Password & Google OAuth
- ✅ Chat API (conversation & messages)
- ✅ Quiz API (create, start, submit, history)
- ✅ Analytics API (performance, graphs, statistics)

### Database Models:
- User (auth, profile)
- Conversation & Message (chat)
- Quiz & Question (quiz structure)
- UserQuizAttempt & UserAnswer (quiz results)

### Backend Setup Steps:

1. **Install PostgreSQL** (if not already installed):
   ```bash
   # macOS
   brew install postgresql@14
   brew services start postgresql@14

   # Create database
   createdb quiz_app
   ```

2. **Configure environment**:
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Run Prisma migrations**:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Start backend server**:
   ```bash
   npm run dev
   ```

### API Endpoints:

**Authentication:**
- `POST /api/auth/register` - Register with email/password
- `POST /api/auth/login` - Login
- `GET /api/auth/google` - Google OAuth
- `GET /api/auth/me` - Get current user

**Chat:**
- `GET /api/chat/conversations` - Get all conversations
- `GET /api/chat/conversations/:id` - Get specific conversation
- `POST /api/chat/conversations` - Create conversation
- `POST /api/chat/messages` - Send message
- `DELETE /api/chat/conversations/:id` - Delete conversation

**Quiz:**
- `GET /api/quiz` - Get all quizzes
- `GET /api/quiz/:id` - Get quiz details
- `GET /api/quiz/:id/start` - Start quiz (get questions)
- `POST /api/quiz/submit` - Submit quiz answers
- `GET /api/quiz/attempts/:id` - Get attempt details
- `GET /api/quiz/history/me` - Get user's quiz history
- `POST /api/quiz` - Create quiz (admin)

**Analytics:**
- `GET /api/analytics` - Get overview analytics
- `GET /api/analytics/graph?period=30` - Get performance graph
- `GET /api/analytics/subjects` - Get subject-wise performance

## Frontend Setup (⚠️ IN PROGRESS)

### Dependencies Installed:
- ✅ React Navigation (navigation)
- ✅ Axios (API calls)
- ✅ Async Storage (token storage)
- ✅ Chart Kit (analytics graphs)

### Directory Structure Created:
```
frontend/src/
├── screens/       # All screen components
├── components/    # Reusable components
├── context/       # Context API for state management
├── services/      # API service layer
├── navigation/    # Navigation configuration
├── utils/         # Utility functions
└── config/        # App configuration
```

## Frontend Implementation Guide

### 1. Configuration Files

**src/config/api.js** - API base URL
```javascript
export const API_BASE_URL = 'http://localhost:3000/api';
```

### 2. API Service Layer

**src/services/api.js** - Axios instance with auth
```javascript
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

**src/services/authService.js** - Authentication API calls
**src/services/chatService.js** - Chat API calls
**src/services/quizService.js** - Quiz API calls
**src/services/analyticsService.js** - Analytics API calls

### 3. Context API (State Management)

**src/context/AuthContext.js** - User authentication state
- `login(email, password)`
- `register(email, password, name)`
- `googleLogin()`
- `logout()`
- `user` state
- `isLoading` state

### 4. Navigation Structure

**src/navigation/AppNavigator.js**
- AuthStack (Login, Register)
- MainStack (TabNavigator)
  - Chat Tab
  - Quiz Tab
  - Analytics Tab

### 5. Screen Components

**Authentication Screens:**
- `LoginScreen.js` - Email/password + Google Sign-In button
- `RegisterScreen.js` - Registration form

**Chat Screens:**
- `ChatListScreen.js` - List of conversations
- `ChatScreen.js` - ChatGPT-like message interface
  - Message bubbles (user/assistant)
  - Text input
  - Send button

**Quiz Screens:**
- `QuizListScreen.js` - Available quizzes
- `QuizScreen.js` - Quiz taking interface
  - Question display
  - 4 option buttons (A, B, C, D)
  - Timer countdown
  - Next/Submit button
  - Auto-submit on timeout
- `QuizResultScreen.js` - Results with analytics
  - Score display
  - Correct/Wrong breakdown
  - Time taken
  - Answer review

**Analytics Screens:**
- `AnalyticsScreen.js` - Overall performance dashboard
  - Stats cards (total attempts, avg score, accuracy)
  - Performance graph (Line chart)
  - Quiz-wise performance (Bar chart)
  - Recent attempts list

### 6. Key Component Features

**Timer Component** (`components/Timer.js`):
- Countdown timer
- Auto-submit when time runs out
- Visual indicator (changes color when < 30 seconds)

**Chart Components** (using react-native-chart-kit):
- Line Chart for score trends
- Bar Chart for quiz performance

**Quiz Option Button**:
- A, B, C, D buttons
- Active/selected state
- Disabled after selection

## Sample Data for Testing

### Create a Quiz (POST /api/quiz):
```json
{
  "title": "JavaScript Basics",
  "description": "Test your JavaScript knowledge",
  "timeLimit": 600,
  "questions": [
    {
      "question": "What is the output of: console.log(typeof null)?",
      "optionA": "null",
      "optionB": "object",
      "optionC": "undefined",
      "optionD": "number",
      "correctAnswer": "B"
    },
    {
      "question": "Which method is used to add elements to an array?",
      "optionA": "push()",
      "optionB": "add()",
      "optionC": "append()",
      "optionD": "insert()",
      "correctAnswer": "A"
    }
  ]
}
```

## Running the Application

### Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend:
```bash
cd frontend
npm start
# Press 'i' for iOS, 'a' for Android, 'w' for Web
```

## Environment Variables

### Backend (.env):
```env
DATABASE_URL="postgresql://user:password@localhost:5432/quiz_app"
JWT_SECRET="your-secret-key"
JWT_EXPIRE="7d"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:3000/api/auth/google/callback"
PORT=3000
NODE_ENV="development"
FRONTEND_URL="http://localhost:8081"
```

### Frontend (app.config.js - if needed):
```javascript
export default {
  expo: {
    name: "quiz-app",
    extra: {
      apiUrl: process.env.API_URL || "http://localhost:3000/api",
    },
  },
};
```

## Features Summary

### ✅ Backend (Complete):
1. User authentication (email/password & Google OAuth)
2. JWT token-based authorization
3. ChatGPT-like conversation system
4. Quiz creation and management
5. Quiz attempt tracking
6. Comprehensive analytics API
7. Performance metrics and graphs
8. RESTful API architecture

### 🔄 Frontend (To Be Implemented):
1. Authentication screens with Google Sign-In
2. Chat interface with message history
3. Quiz taking with timer functionality
4. Quiz results with detailed analytics
5. Analytics dashboard with charts
6. State management with Context API
7. API integration with Axios
8. Responsive UI design

## Next Steps

1. **Implement Auth Context** - Manage user state globally
2. **Create Auth Screens** - Login, Register with validation
3. **Setup Navigation** - Auth flow + Main tabs
4. **Build Chat UI** - Message list + input
5. **Build Quiz UI** - Question display + timer + options
6. **Build Analytics UI** - Charts and statistics
7. **Integrate APIs** - Connect all screens to backend
8. **Add Google OAuth** - Expo AuthSession configuration
9. **Testing** - Test all flows end-to-end
10. **Polish UI** - Styling and animations

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs
6. Copy Client ID and Secret to backend .env
7. Configure Expo AuthSession in frontend

## Troubleshooting

### Backend Issues:
- **Prisma errors**: Run `npm run prisma:generate`
- **Database connection**: Check DATABASE_URL in .env
- **Port conflict**: Change PORT in .env

### Frontend Issues:
- **Metro bundler**: Clear cache with `expo start -c`
- **Module not found**: Run `npm install`
- **API connection**: Update API_BASE_URL for your environment

## Additional Features (Future Enhancements)

- [ ] Real-time chat with WebSocket
- [ ] Push notifications for quiz reminders
- [ ] Social features (leaderboards, sharing)
- [ ] Offline mode with data sync
- [ ] Dark mode theme
- [ ] Multi-language support
- [ ] Audio/video questions in quiz
- [ ] AI-powered quiz generation
- [ ] Study streak tracking
- [ ] Achievement badges

## License

MIT

## Support

For issues or questions, please create an issue in the repository.
# Quiz_Mohit
# Quiz_Mohit
