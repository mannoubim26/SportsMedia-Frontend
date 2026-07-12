# SportsMedia — Frontend

A sports social platform where users can share posts, interact with content, and connect with the community.

## Tech Stack

- **React 19** + **TypeScript** — component-based UI
- **Vite** — build tooling
- **Tailwind CSS** + **shadcn/ui** — styling and UI components
- **React Router v7** — client-side routing
- **JWT** (via `localStorage`) — session management

## Prerequisites

- Node.js 18+
- A running instance of the [SportsMedia Backend](../SportsMedia-Backend)

## Getting Started

```bash
# Install dependencies
npm install

# Copy and configure environment variables
cp .env.example .env
# Set VITE_API_URL to your backend URL (default: http://localhost:3000/api)
# Set VITE_UPLOADS_URL to where the backend serves uploaded files (default: http://localhost:3000)

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend REST API | `http://localhost:3000/api` |
| `VITE_UPLOADS_URL` | Base URL for uploaded media files | `http://localhost:3000` |
| `VITE_APP_NAME` | App name shown in the UI | `SportsMedia` |

## Building for Production

```bash
npm run build
```

The output is placed in `dist/`. The included `vercel.json` rewrites all routes to `index.html` for SPA routing.

## Project Structure

```
src/
├── api/          # Typed API client (fetch wrapper + per-resource modules)
├── components/   # Shared UI components (PostCard, CommentSection, SkeletonCard, …)
│   └── ui/       # shadcn/ui primitives
├── contexts/     # React contexts (Auth, Toast, Theme)
├── hooks/        # Custom hooks
├── lib/          # Utilities (cn, formatDate, mediaUrl, …)
├── pages/        # Route-level page components
└── Router.tsx    # Route definitions
```

## Features

- **Authentication** — register, login, logout; protected routes redirect to `/login`
- **User profiles** — avatar, bio, post history, liked posts tab; editable
- **Posts (CRUD)** — create with image upload, hashtags and category; edit and delete by owner
- **Comments** — add and delete comments on post detail pages
- **Likes & Shares** — toggle like/share with optimistic UI updates
- **Social sharing** — share posts to Twitter/X, Facebook, WhatsApp, or copy link
- **Search** — find posts by title, description, hashtag, or category
- **Category filter** — filter the home feed by sport category
- **Responsive** — mobile-friendly header with collapsible menu

## Deployment

The project is configured for Vercel. Set the environment variables in the Vercel dashboard and deploy directly from the repository.
