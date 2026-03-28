# PYQVault - Previous Year Question Papers Platform

A full-stack web application for browsing, searching, and downloading Previous Year Question Papers (PYQs) for Indian government exams.

## Features

- **Browse Exams**: Explore PYQs organized by exam (UPSC, SSC, IBPS, GATE, CAT, etc.)
- **Year-wise Navigation**: Filter papers by year
- **Full-text Search**: Search across all papers using keywords
- **PDF Viewer**: Preview papers directly in the browser (Google Drive in production, local fallback in dev)
- **Admin Panel**: Secure dashboard for uploading and managing papers
- **Auto-scraping**: Automated scrapers for UPSC and SSC websites (runs weekly)

## Tech Stack

### Backend
- Node.js 20+ with Express.js
- MongoDB with Mongoose
- Google Drive API for file storage
- JWT authentication
- Cheerio + Axios for web scraping

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- TanStack React Query

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB Atlas account (or local MongoDB)
- Google Cloud project with Drive API enabled
- Service account key for Google Drive

### Environment Setup

#### Backend

```bash
cd server
cp .env.example .env
# Edit .env with your values
npm install
npm run seed  # Seed initial exam data
npm run dev   # Start development server
```

#### Frontend

```bash
cd client
cp .env.example .env.local
# Edit .env.local with NEXT_PUBLIC_API_URL
npm install
npm run dev   # Start development server
```

### Required Environment Variables

**Backend (.env)**
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-64-char-secret
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD_HASH=bcrypt-hash
GOOGLE_SERVICE_ACCOUNT_KEY_FILE=./service-account-key.json
GOOGLE_DRIVE_FOLDER_ID=your-folder-id
PORT=5000
API_PUBLIC_URL=http://localhost:5000
```

**Frontend (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## API Endpoints

### Public
- `GET /api/exams` - List all exams
- `GET /api/exams/:slug` - Exam details with years
- `GET /api/exams/categories` - Available categories
- `GET /api/papers` - List papers (with filters)
- `GET /api/papers/search` - Full-text search
- `GET /api/papers/:id` - Single paper

### Admin (requires JWT)
- `POST /api/auth/login` - Admin login
- `POST /api/admin/papers/upload` - Upload PDF
- `GET /api/admin/papers/pending` - Pending review queue
- `PATCH /api/admin/papers/:id` - Update paper status/metadata
- `DELETE /api/admin/papers/:id` - Delete paper
- `GET /api/admin/stats` - Dashboard statistics
- `POST /api/admin/scrape/run` - Trigger scrapers

## Project Structure

```
pyqvault/
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/         # DB, Google Drive config
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routes
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/      # Auth, validation, errors
│   │   ├── services/        # Business logic (Drive)
│   │   ├── scrapers/        # Web scrapers
│   │   └── cron/           # Scheduled jobs
│   └── index.js
├── client/                 # Next.js frontend
│   ├── app/               # Pages (App Router)
│   ├── components/        # React components
│   ├── lib/               # API client, utilities
│   └── types/             # TypeScript types
└── README.md
```

## Deployment

### Backend (Render.com)

1. Create new Web Service
2. Connect GitHub repository
3. Set build command: `cd server && npm install`
4. Set start command: `cd server && npm start`
5. Add environment variables from .env

### Frontend (Vercel)

1. Import project from GitHub
2. Set root directory: `client`
3. Add environment variable: `NEXT_PUBLIC_API_URL`
4. Deploy

## License

MIT License - See LICENSE file for details.

## Contributing

1. Create a feature branch from `develop`
2. Make your changes
3. Submit a pull request

## Acknowledgments

- Previous year question papers are property of respective examination authorities
- Built for educational purposes to help exam aspirants
