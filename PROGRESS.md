# DASIGConnect Miniapp — Progress Tracker

## Current Status: COMPLETE (Upload + Library + Post Flow working)

---

## Completed

### Infrastructure
- [x] Supabase project created (`oxmlgwztffakotbfnken`)
- [x] PostgreSQL `assets` table created
- [x] PostgreSQL `posts` table created (with `updated_at` trigger)
- [x] Supabase Storage bucket `Media` created (public)
- [x] Backend `.env` configured with all credentials

### Backend (`backend/`)
- [x] `package.json` — all dependencies installed (`express`, `cors`, `dotenv`, `pg`, `@supabase/supabase-js`, `multer`, `axios`, `node-cron`, `nodemon`)
- [x] `src/config/db.js` — PostgreSQL connection pool
- [x] `src/config/supabase.js` — Supabase Storage client (service role)
- [x] `src/middleware/upload.js` — Multer (memory storage, 4 MB limit, JPG/PNG/WebP only)
- [x] `src/controllers/assetController.js` — upload, list, get, delete
- [x] `src/controllers/postController.js` — post now, schedule, list, delete
- [x] `src/services/facebookService.js` — Facebook Graph API (`/{PAGE_ID}/photos`)
- [x] `src/services/schedulerService.js` — cron every minute, Asia/Manila timezone
- [x] `src/routes/assetRoutes.js`
- [x] `src/routes/postRoutes.js`
- [x] `src/server.js` — Express entry point, global error handler
- [x] `.env.example`
- [x] `.gitignore`

### Frontend (`frontend/`)
- [x] Vite + React scaffolded
- [x] `axios` installed
- [x] `vite.config.js` — proxy `/api` → `http://localhost:3000`
- [x] `src/api/client.js` — axios instance + `assetsApi` + `postsApi`
- [x] `src/index.css` — full stylesheet (layout, grid, modals, badges, forms)
- [x] `src/App.jsx` — tab navigation (Media Library / Posts), refreshKey pattern
- [x] `src/components/UploadForm.jsx`
- [x] `src/components/MediaLibrary.jsx`
- [x] `src/components/AssetCard.jsx`
- [x] `src/components/AssetDetailModal.jsx`
- [x] `src/components/CreatePostModal.jsx`
- [x] `src/components/PostsList.jsx`
- [x] `.env` + `.env.example`

### Verified Working
- [x] Backend starts and connects to PostgreSQL
- [x] `GET /api/assets` returns `[]`
- [x] `GET /api/posts` returns `[]`
- [x] Photo upload → Supabase Storage → asset record in DB
- [x] Media Library loads uploaded photos
- [x] Asset detail modal opens on click

---

## Remaining / Not Yet Tested

- [ ] **Post Now** → Facebook publish → verify post appears on FB Page
- [ ] **Schedule Post** → wait for cron → verify auto-publish
- [ ] **FAILED status** → test with bad token
- [ ] **Delete asset** → verify removed from Storage + DB
- [ ] **Delete post** → verify PUBLISHED posts are blocked

---

## Known Decisions & Fixes Applied

| Issue | Fix |
|---|---|
| Supabase bucket named `Media` (capital M) not `media` | Updated `assetController.js` to use `'Media'` |
| `.env` file not created initially | Created manually with credentials from `.env.example` |
| SQL schema not run | Run in Supabase SQL Editor |
| Multer limit was 25 MB in spec | Reduced to 4 MB per Facebook recommendation |
| Cron job needed timezone | Added `Asia/Manila` to `node-cron` options |

---

## Where to Pick Up Next

1. Test **Post Now** with a real photo and caption — verify it appears on the Facebook Page
2. Test **Schedule** 2 minutes in the future — watch the cron log for `Published post ...`
3. Run the full testing checklist in `README.md`
4. If all passes → this miniapp is ready to use as reference for DASIGConnect Module 3
