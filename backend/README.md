# Bookmark Manager Backend

Express + PostgreSQL backend for the bookmark manager application.

## Setup

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Set up PostgreSQL**:
   ```bash
   # Create database
   createdb bookmarks_db
   
   # Run schema
   psql bookmarks_db < db/schema.sql
   
   # (Optional) Seed data
   psql bookmarks_db < db/seed.sql
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start server**:
   ```bash
   npm run dev
   ```

Server runs on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout

### Bookmarks
- `GET /api/bookmarks` - Get all bookmarks
- `POST /api/bookmarks` - Create bookmark
- `PUT /api/bookmarks/:id` - Update bookmark
- `DELETE /api/bookmarks/:id` - Delete bookmark
- `POST /api/bookmarks/batch/delete` - Batch delete
- `POST /api/bookmarks/batch/move` - Batch move to folder

### Folders
- `GET /api/folders` - Get folder tree
- `POST /api/folders` - Create folder
- `PUT /api/folders/:id` - Update folder
- `DELETE /api/folders/:id` - Delete folder

### Tags
- `GET /api/tags` - Get all tags
- `POST /api/tags` - Create tag
- `DELETE /api/tags/:id` - Delete tag

### Search
- `GET /api/search?q=query&tags=tag1,tag2` - Search bookmarks

## Demo Credentials - [doesnt work due to wrong hash in db]
- Email: `demo@example.com`
- Password: `demo123`
