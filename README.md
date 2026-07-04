# Bookmark Manager

A modern, full-stack bookmark management application with a beautiful UI and powerful features.

## Features

- 📁 **Hierarchical Folders** - Organize bookmarks in nested folders
- 🏷️ **Tags** - Multi-tag support for flexible categorization
- 🔍 **Advanced Search** - Real-time search with filters
- ⭐ **Favorites** - Quick access to important bookmarks
- 📱 **Responsive Design** - Beautiful UI on desktop and mobile
- 🔐 **Authentication** - Secure JWT-based user authentication
- 🎨 **Dark Mode** - Modern glassmorphism design

## Tech Stack

### Frontend
- React 18 + TypeScript
- Redux Toolkit + RTK Query
- Tailwind CSS
- Vite

### Backend
- Express.js
- PostgreSQL
- JWT Authentication
- bcrypt

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install

# Set up database
createdb bookmarks_db
psql bookmarks_db < db/schema.sql
psql bookmarks_db < db/seed.sql

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Start server
npm run dev
```

### 2. Frontend Setup

```bash
npm install
npm run dev
```

## API Documentation

See [backend/README.md](backend/README.md) for full API documentation.

## Demo Credentials

- Email: `demo@example.com`
- Password: `demo123`

## Project Structure

```
├── backend/                # Express + PostgreSQL backend
│   ├── controllers/       # Route controllers
│   ├── routes/           # API routes
│   ├── middleware/       # Auth middleware
│   ├── config/          # Database config
│   └── db/              # Schema and seeds
├── src/
│   ├── components/      # React components
│   ├── pages/          # Page components
│   ├── store/          # Redux store + RTK Query
│   └── hooks/          # Custom React hooks
└── public/             # Static assets
```

## Environment Variables

### Backend (.env)
```
PORT=3001
DATABASE_URL=postgresql://user:password@localhost:5432/bookmarks_db
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-key
```

### Frontend
Create a `.env` file in the root:
```
VITE_API_URL=http://localhost:3001/api
```

## Development

- Frontend runs on `http://localhost:5173`
- Backend runs on `http://localhost:3001`
- Ensure PostgreSQL is running on port 5432

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/980970b3-a1c1-427b-8363-a4091bf1078c) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS


