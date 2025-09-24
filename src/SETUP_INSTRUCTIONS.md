# 🚀 StreamFlix Setup Instructions

Complete step-by-step guide to download and run the StreamFlix video streaming platform locally.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **MongoDB 4.4+** - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)
- **Docker & Docker Compose** (optional) - [Download here](https://www.docker.com/)

## 📥 Download Project

### Method 1: Git Clone
```bash
git clone <your-repository-url>
cd streamflix
```

### Method 2: Download ZIP
1. Download the project as a ZIP file
2. Extract to your desired location
3. Open terminal in the project directory

## 🔧 Setup Guide

### Option A: Quick Start with Docker (Recommended)

1. **Navigate to project directory**
   ```bash
   cd streamflix
   ```

2. **Start all services with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Wait for services to start** (this may take a few minutes)
   ```bash
   docker-compose logs -f
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27017

5. **Seed the database with sample data** (optional)
   ```bash
   docker-compose exec backend npm run seed
   ```

### Option B: Manual Setup

#### Step 1: Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables**
   Edit `backend/.env` file with your settings:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/streamflix
   JWT_SECRET=your-super-secret-jwt-key-here-min-32-characters-long
   FRONTEND_URL=http://localhost:3000
   ```

5. **Start MongoDB**
   
   **On macOS/Linux:**
   ```bash
   # Using system service
   sudo systemctl start mongod
   
   # Or using Homebrew (macOS)
   brew services start mongodb-community
   ```
   
   **On Windows:**
   ```bash
   # Start MongoDB service from Services panel
   # Or run mongod.exe directly
   ```
   
   **Using Docker:**
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:7
   ```

6. **Create upload directories**
   ```bash
   mkdir -p uploads/videos uploads/thumbnails
   ```

7. **Build and start backend server**
   ```bash
   npm run build
   npm start
   
   # Or for development with hot reload
   npm run dev
   ```

#### Step 2: Frontend Setup

1. **Open new terminal and navigate to project root**
   ```bash
   cd .. # Back to project root
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Create environment file** (optional)
   ```bash
   # Create .env in root directory
   cp .env.example .env
   # or manually create:
   echo "VITE_API_URL=http://localhost:5000/api" > .env
   ```

4. **Start frontend development server**
   ```bash
   npm run dev
   ```

#### Step 3: Seed Database (Optional)

1. **In backend directory, run seed script**
   ```bash
   cd backend
   npm run seed
   ```

## 🎯 Access Your Application

Once everything is running:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **API Health Check**: http://localhost:5000/health

## 👤 Demo Accounts

The seeded database includes these demo accounts:

**Admin Account:**
- Email: `admin@demo.com`
- Password: `password`
- Features: Full admin access, content management

**Regular User:**
- Email: `user@demo.com`  
- Password: `password`
- Features: Premium subscription, sample watchlist

## 🔍 Verify Installation

### Check Backend Status
```bash
curl http://localhost:5000/health
```
Should return: `{"status":"OK","timestamp":"...","uptime":...}`

### Check Database Connection
```bash
# If using MongoDB directly
mongo streamflix --eval "db.users.count()"

# If using Docker
docker exec -it streamflix-mongodb mongo streamflix --eval "db.users.count()"
```

### Check Frontend
Open http://localhost:3000 - you should see the StreamFlix login page.

## 🚨 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill processes on ports 3000, 5000, 27017
   lsof -ti:3000 | xargs kill -9
   lsof -ti:5000 | xargs kill -9
   lsof -ti:27017 | xargs kill -9
   ```

2. **MongoDB Connection Error**
   ```bash
   # Check if MongoDB is running
   ps aux | grep mongod
   
   # Start MongoDB service
   sudo systemctl start mongod
   ```

3. **Permission Errors**
   ```bash
   # Fix upload directory permissions
   chmod 755 backend/uploads
   chmod 755 backend/uploads/videos backend/uploads/thumbnails
   ```

4. **Node Modules Issues**
   ```bash
   # Clean install
   rm -rf node_modules package-lock.json
   npm install
   
   # For backend
   cd backend
   rm -rf node_modules package-lock.json
   npm install
   ```

5. **Docker Issues**
   ```bash
   # Stop and remove containers
   docker-compose down -v
   
   # Rebuild and start
   docker-compose up --build -d
   ```

### Check Logs

**Manual Setup:**
```bash
# Backend logs
cd backend && npm run dev

# Frontend logs
npm run dev
```

**Docker Setup:**
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

## 📁 Project Structure Verification

Your project should look like this:
```
streamflix/
├── src/                     # Frontend React app
├── backend/                 # Backend Express API
├── docker-compose.yml       # Docker services
├── package.json            # Frontend dependencies
├── README.md               # Documentation
└── SETUP_INSTRUCTIONS.md   # This file
```

## 🔄 Development Workflow

1. **Start backend in development mode**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start frontend in development mode**
   ```bash
   npm run dev
   ```

3. **Make changes** - both servers will auto-reload on file changes

4. **Test your changes** at http://localhost:3000

## 🚀 Next Steps

1. **Explore the Admin Dashboard** - Login with admin account
2. **Upload Sample Videos** - Use the admin panel to add content
3. **Test User Features** - Create watchlists, view analytics
4. **Customize Styling** - Modify Tailwind CSS in `styles/globals.css`
5. **Add New Features** - Extend the API and React components

## 🆘 Need Help?

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the logs for error messages
3. Ensure all prerequisites are properly installed
4. Verify your environment variables are correct
5. Try the Docker setup if manual setup fails

## 🎉 Success!

You should now have a fully functional video streaming platform running locally! 

**Key URLs:**
- **App**: http://localhost:3000
- **API**: http://localhost:5000/api
- **Health**: http://localhost:5000/health

**Demo Accounts:**
- **Admin**: admin@demo.com / password
- **User**: user@demo.com / password

Enjoy exploring your new StreamFlix platform! 🍿🎬