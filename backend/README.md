# Dating App Backend API

A comprehensive REST API for a dating application built with Express.js and MongoDB.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **User Profiles**: Complete profile management with photo uploads
- **Matching System**: Swipe-based matching with compatibility scoring
- **Real-time Messaging**: Socket.IO powered chat system
- **Location-based Discovery**: Find users within specified distance
- **Advanced Filtering**: Age, interests, and preference-based filtering
- **File Upload**: Secure photo upload with validation
- **Rate Limiting**: Protection against abuse
- **Security**: Helmet, CORS, and input validation

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.IO
- **File Upload**: Multer
- **Validation**: Express-validator
- **Security**: Helmet, CORS, bcryptjs

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/dating-app
   JWT_SECRET=your-super-secret-jwt-key
   PORT=5000
   NODE_ENV=development
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Run the application**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `POST /logout` - User logout
- `GET /me` - Get current user
- `POST /refresh` - Refresh JWT token
- `POST /forgot-password` - Request password reset

### Users (`/api/users`)
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile
- `POST /photos` - Upload photos
- `DELETE /photos/:photoId` - Delete photo
- `PUT /photos/:photoId/profile` - Set profile photo
- `GET /discover` - Get potential matches
- `GET /:userId` - Get user by ID
- `PUT /settings` - Update user settings

### Swipes (`/api/swipes`)
- `POST /` - Record a swipe (like/dislike)
- `GET /history` - Get swipe history
- `GET /likes-received` - Get users who liked you
- `GET /stats` - Get swipe statistics
- `DELETE /:swipeId` - Undo swipe (premium)

### Matches (`/api/matches`)
- `GET /` - Get all matches
- `GET /:matchId` - Get match details
- `DELETE /:matchId` - Unmatch user
- `GET /stats` - Get match statistics

### Messages (`/api/messages`)
- `GET /:matchId` - Get messages for match
- `POST /:matchId` - Send message
- `PUT /:messageId` - Edit message
- `DELETE /:messageId` - Delete message
- `GET /unread/count` - Get unread count
- `POST /:matchId/read` - Mark messages as read

## Database Schema

### User Model
```javascript
{
  email: String (unique),
  password: String (hashed),
  name: String,
  age: Number,
  gender: String,
  location: {
    type: 'Point',
    coordinates: [longitude, latitude],
    address: String
  },
  bio: String,
  photos: [{
    url: String,
    isProfile: Boolean,
    uploadedAt: Date
  }],
  interests: [String],
  preferences: {
    ageRange: { min: Number, max: Number },
    maxDistance: Number,
    interestedIn: [String]
  },
  settings: {
    notifications: { ... },
    privacy: { ... },
    discovery: { ... }
  }
}
```

### Match Model
```javascript
{
  users: [ObjectId],
  matchedAt: Date,
  lastMessage: ObjectId,
  lastActivity: Date,
  isActive: Boolean,
  unreadCount: Map
}
```

### Message Model
```javascript
{
  match: ObjectId,
  sender: ObjectId,
  content: String,
  messageType: String,
  isRead: Boolean,
  readAt: Date,
  createdAt: Date
}
```

### Swipe Model
```javascript
{
  swiper: ObjectId,
  swiped: ObjectId,
  isLike: Boolean,
  timestamp: Date
}
```

## Real-time Features

The API includes Socket.IO for real-time features:

- **Live Messaging**: Instant message delivery
- **Typing Indicators**: Show when users are typing
- **Online Status**: Real-time online/offline status
- **Match Notifications**: Instant match notifications

### Socket Events

**Client to Server:**
- `authenticate` - Authenticate socket connection
- `join_match` - Join a match room
- `send_message` - Send a message
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator

**Server to Client:**
- `new_message` - Receive new message
- `user_typing` - User typing status
- `auth_error` - Authentication error
- `message_error` - Message sending error

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs with salt rounds
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configurable cross-origin requests
- **Helmet**: Security headers
- **File Upload Security**: Type and size validation

## Development

### Running Tests
```bash
npm test
```

### Code Structure
```
backend/
├── models/          # Database models
├── routes/          # API route handlers
├── middleware/      # Custom middleware
├── utils/           # Utility functions
├── uploads/         # File upload directory
├── server.js        # Main server file
└── package.json     # Dependencies
```

### Environment Variables
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `CORS_ORIGINS` - Allowed CORS origins
- `MAX_FILE_SIZE` - Maximum file upload size
- `UPLOAD_PATH` - File upload directory

## Production Deployment

1. **Set environment variables**
2. **Use process manager** (PM2 recommended)
3. **Set up reverse proxy** (Nginx)
4. **Configure SSL/TLS**
5. **Set up monitoring**
6. **Configure database backups**

## API Response Format

### Success Response
```json
{
  "message": "Success message",
  "data": { ... },
  "page": 1,
  "limit": 20,
  "total": 100
}
```

### Error Response
```json
{
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.