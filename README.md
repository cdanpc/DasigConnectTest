# DASIGConnect Miniapp

A standalone test application that validates the Facebook publishing workflow before building the full DASIGConnect system. Functions as a working reference implementation for Module 3.

## What It Does

- Upload photos → stored in Supabase Storage, metadata in PostgreSQL
- View uploaded photos in a Media Library grid
- Click a photo → see details + "Use in New Post" button
- Create a post with caption, tags, and Post Now or Schedule for later
- Backend cron job auto-publishes scheduled posts when their time arrives
- Posts list shows status: DRAFT, SCHEDULED, PUBLISHED, or FAILED

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite (port 5173) |
| Backend | Node.js + Express (port 3000) |
| Database | PostgreSQL via Supabase |
| File Storage | Supabase Storage |
| External API | Facebook Graph API |
| Scheduler | node-cron (every minute, Asia/Manila) |

## Project Structure

```
DasigConnect-Test/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js             # PostgreSQL connection pool
│   │   │   └── supabase.js       # Supabase Storage client
│   │   ├── controllers/
│   │   │   ├── assetController.js
│   │   │   └── postController.js
│   │   ├── routes/
│   │   │   ├── assetRoutes.js
│   │   │   └── postRoutes.js
│   │   ├── services/
│   │   │   ├── facebookService.js   # Facebook Graph API
│   │   │   └── schedulerService.js  # Cron job
│   │   ├── middleware/
│   │   │   └── upload.js            # Multer (4 MB limit)
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── client.js            # Axios instance + API helpers
    │   ├── components/
    │   │   ├── UploadForm.jsx
    │   │   ├── MediaLibrary.jsx
    │   │   ├── AssetCard.jsx
    │   │   ├── AssetDetailModal.jsx
    │   │   ├── CreatePostModal.jsx
    │   │   └── PostsList.jsx
    │   ├── App.jsx
    │   └── index.css
    ├── .env.example
    └── package.json
```

## Prerequisites

- Node.js 18+
- A Supabase project with:
  - PostgreSQL schema applied (see Database Setup)
  - A storage bucket named `Media` set to **Public**
- A Facebook Page with a long-lived Page Access Token

## Setup

### 1. Database

Run the following in **Supabase Dashboard → SQL Editor**:

```sql
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  storage_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
  caption TEXT NOT NULL,
  tags TEXT[],
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
    CHECK (status IN ('DRAFT', 'SCHEDULED', 'PUBLISHED', 'FAILED')),
  scheduled_for TIMESTAMP WITH TIME ZONE,
  published_at TIMESTAMP WITH TIME ZONE,
  facebook_post_id VARCHAR(255),
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Fill in your credentials in .env
npm install
npm run dev
```

Expected output:
```
Server running on http://localhost:3000
Scheduler started — checking every minute (Asia/Manila)
PostgreSQL connected
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`

## Environment Variables

### `backend/.env`

```env
PORT=3000
DATABASE_URL=postgresql://postgres.<project-id>:<password>@<host>:5432/postgres
SUPABASE_URL=https://<project-id>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
FACEBOOK_PAGE_ID=your_page_id
FACEBOOK_PAGE_ACCESS_TOKEN=your_page_access_token
FACEBOOK_API_VERSION=v25.0
```

### `frontend/.env`

```env
VITE_API_URL=http://localhost:3000
```

## API Reference

### Assets

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/assets/upload` | Upload a photo (multipart, field name: `photo`) |
| GET | `/api/assets` | List all assets |
| GET | `/api/assets/:id` | Get single asset |
| DELETE | `/api/assets/:id` | Delete asset + file from Storage |

### Posts

| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/posts/now` | `{ asset_id, caption, tags }` | Publish immediately to Facebook |
| POST | `/api/posts/schedule` | `{ asset_id, caption, tags, scheduled_for }` | Schedule for later |
| GET | `/api/posts` | `?status=` (optional) | List all posts |
| DELETE | `/api/posts/:id` | — | Delete non-published post |

## Testing Checklist

- [ ] Upload a photo → appears in Media Library
- [ ] Click asset → detail modal opens
- [ ] Click "Use in New Post" → create post modal opens
- [ ] Post Now → status shows PUBLISHED, post appears on Facebook Page
- [ ] Schedule a post 2 minutes ahead → status auto-updates to PUBLISHED after time passes
- [ ] Invalid token → status shows FAILED with error message
- [ ] Delete a DRAFT or SCHEDULED post → succeeds
- [ ] Delete a PUBLISHED post → blocked (expected)

## Notes

- Maximum upload size: **4 MB** (Facebook photo recommendation)
- Supported formats: JPG, PNG, WebP
- Scheduler timezone: **Asia/Manila (UTC+8)**
- Facebook token expiry: long-lived Page tokens last ~60 days — regenerate via Graph API Explorer when expired
- No authentication — single-user test app only
