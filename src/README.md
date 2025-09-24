# StreamFlix - Video Streaming Platform

A full-stack video streaming platform built with React, Node.js, Express, and MongoDB. Features include user authentication, video management, watchlists, admin dashboard, and more.

## 🚀 Features

- **User Authentication**: JWT-based auth with registration/login
- **Video Streaming**: Adaptive video player with quality selection
- **User Management**: Profiles, subscriptions, parental controls
- **Admin Dashboard**: Content management, user analytics, system stats  
- **Watchlist**: Save and organize favorite videos
- **Search & Filter**: Find content by genre, rating, year, etc.
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Analytics**: View tracking and recommendations

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Shadcn/UI** component library
- **Vite** for build tooling
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Multer** for file uploads
- **bcryptjs** for password hashing

### DevOps
- **Docker** & Docker Compose
- **Nginx** for reverse proxy
- **Redis** for caching (optional)

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB 4.4+
- npm or yarn
- Docker & Docker Compose (optional)

## 🔧 Installation & Setup

### Option 1: Manual Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd streamflix
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```

3. **Configure Environment Variables**
   Edit `backend/.env`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/streamflix
   JWT_SECRET=your-super-secret-jwt-key-here-min-32-characters
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service (macOS/Linux)
   sudo systemctl start mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo
   ```

5. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```

6. **Frontend Setup**
   ```bash
   cd ..  # Back to root directory
   npm install
   ```

7. **Start Frontend**
   ```bash
   npm run dev
   ```

### Option 2: Docker Setup

1. **Clone and start with Docker Compose**
   ```bash
   git clone <repository-url>
   cd streamflix
   docker-compose up -d
   ```

This will start:
- Frontend on http://localhost:3000
- Backend API on http://localhost:5000
- MongoDB on localhost:27017
- Nginx reverse proxy on http://localhost:80

## 📁 Project Structure

```
streamflix/
├── src/                          # Frontend source
│   ├── components/              # React components
│   ├── utils/                   # Utilities & API client
│   └── styles/                  # CSS & styling
├── backend/                     # Backend source
│   ├── src/
│   │   ├── models/             # MongoDB models
│   │   ├── routes/             # API routes
│   │   ├── middleware/         # Express middleware
│   │   └── server.ts           # Main server file
│   └── uploads/                # File uploads
├── docker-compose.yml          # Docker services
├── nginx.conf                  # Nginx configuration
└── README.md                   # This file
```

## 🔑 Default Admin Account

After starting the application, you can create an admin account by:

1. Going to the registration page
2. Checking the "Create as admin account" checkbox
3. Using these credentials for demo purposes:
   - **Email**: admin@demo.com
   - **Password**: password

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login  
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Videos
- `GET /api/videos` - Get videos (with filters)
- `GET /api/videos/:id` - Get single video
- `POST /api/videos` - Upload video (Admin)
- `PUT /api/videos/:id` - Update video (Admin)
- `DELETE /api/videos/:id` - Delete video (Admin)

### Watchlist
- `GET /api/watchlist` - Get user watchlist
- `POST /api/watchlist/:videoId` - Add to watchlist
- `DELETE /api/watchlist/:videoId` - Remove from watchlist

### Analytics
- `POST /api/analytics/view` - Record video view
- `GET /api/analytics/history` - Get viewing history
- `GET /api/analytics/recommendations` - Get recommendations

### Admin
- `GET /api/admin/stats` - Get admin statistics
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user

## 🎨 Customization

### Adding New Video Formats
Modify `backend/src/routes/videos.ts` to support additional formats:

```typescript
const allowedVideoTypes = /mp4|avi|mkv|mov|wmv|flv|webm|m4v/
```

### Changing Subscription Plans
Update subscription plans in:
- `backend/src/models/User.ts` 
- `frontend/src/components/UserProfile.tsx`

### Custom Themes
Modify `styles/globals.css` to change the color scheme and design tokens.

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests  
cd ..
npm test
```

## 📦 Deployment

### Production Build

```bash
# Build frontend
npm run build

# Build backend
cd backend
npm run build
```

### Environment Variables for Production

```env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db-url
JWT_SECRET=your-production-jwt-secret
FRONTEND_URL=https://yourdomain.com
```

### Docker Production

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 🔒 Security Considerations

- Change default JWT secret in production
- Use HTTPS in production
- Configure CORS properly
- Implement rate limiting
- Use environment variables for sensitive data
- Regular security updates

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**: Ensure MongoDB is running and connection string is correct
2. **File Upload Issues**: Check upload directory permissions
3. **CORS Errors**: Verify FRONTEND_URL in backend environment
4. **Build Errors**: Clear node_modules and reinstall dependencies

### Logs

```bash
# Backend logs
cd backend
npm run dev

# Docker logs
docker-compose logs -f backend
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🚀 Future Enhancements

- [ ] Live streaming support
- [ ] Mobile applications (React Native)
- [ ] Social features (comments, sharing)
- [ ] Payment integration for subscriptions
- [ ] Advanced analytics and reporting
- [ ] Content recommendation ML
- [ ] Multi-language support
- [ ] Offline viewing capabilities

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

---

Built with ❤️ by the StreamFlix Team