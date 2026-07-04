# Bookmark Manager Setup Guide

## Environment Variables

### Backend (.env file in backend/ directory)
Create a `.env` file in the `backend/` directory with the following variables:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/bookmark_manager

# JWT
JWT_SECRET=your-super-secret-jwt-key-here

# Server
PORT=3001
NODE_ENV=development
```

### Frontend (.env file in root directory)
Create a `.env` file in the root directory with:

```env
# Frontend API URL
VITE_API_URL=http://localhost:3001/api
```

## Database Setup

1. Make sure PostgreSQL is running
2. Create a database named `bookmark_manager`
3. Run the schema setup:
   ```bash
   cd backend
   npm run db:setup
   ```
4. (Optional) Seed with sample data:
   ```bash
   npm run db:seed
   ```

## Running the Application

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
npm install
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api

## Features Implemented

✅ **Authentication**
- User registration and login
- JWT token-based authentication
- Protected routes

✅ **Bookmarks**
- Create, read, update, delete bookmarks
- Search bookmarks
- Favorite bookmarks
- Tag management

✅ **Folders**
- Create and manage folders
- Organize bookmarks into folders

✅ **UI/UX**
- Modern, responsive design
- Loading states
- Error handling
- Toast notifications
- Mobile-friendly

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Bookmarks
- `GET /api/bookmarks` - Get all bookmarks
- `POST /api/bookmarks` - Create bookmark
- `PUT /api/bookmarks/:id` - Update bookmark
- `DELETE /api/bookmarks/:id` - Delete bookmark
- `POST /api/bookmarks/batch/delete` - Batch delete
- `POST /api/bookmarks/batch/move` - Batch move

### Folders
- `GET /api/folders` - Get all folders
- `POST /api/folders` - Create folder
- `PUT /api/folders/:id` - Update folder
- `DELETE /api/folders/:id` - Delete folder

### Tags
- `GET /api/tags` - Get all tags
- `POST /api/tags` - Create tag
- `DELETE /api/tags/:id` - Delete tag

### Search
- `GET /api/search` - Search bookmarks
