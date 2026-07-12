# CloudVault — Unified Multi-Cloud Storage & Backup Platform

A web-based platform for secure file storage, automated backups, cloud synchronization, and disaster recovery through a centralized management dashboard.

**Stack:** Next.js (frontend) · Spring Boot (backend) · AWS S3 · PostgreSQL · JWT + Google OAuth

## Features

- **Centralized storage** — Upload, organize, and access files via a unified dashboard (direct-to-S3 presigned uploads)
- **Automated backups** — Schedule daily/weekly AWS S3 snapshots; run on-demand backups
- **Cloud sync** — Sync status and manual sync across connected endpoints
- **Disaster recovery** — Soft-delete trash with restore; backup snapshots for data protection
- **Storage monitoring** — Real-time quota usage, file counts, and backup status
- **Multi-cloud roadmap** — AWS S3 active; Azure Blob and GCS planned

## Project structure

```
CloudVault/
├── cloud-storage-backend/   # Spring Boot API (port 8080)
└── cloud-storage-frontend/  # Next.js app (port 3000)
```

## Quick start

### Backend

```bash
cd cloud-storage-backend
mvn spring-boot:run
```

Configure `src/main/resources/application.yml` (PostgreSQL, AWS credentials, JWT secret).

### Frontend

```bash
cd cloud-storage-frontend
npm install
npm run dev
```

Set `NEXTAUTH_SECRET`, Google OAuth keys, and database URL in `.env.local`.

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login (JWT) |
| POST | `/api/auth/google` | Google OAuth |
| GET | `/api/files/list` | List active files |
| GET | `/api/files/trash` | List deleted files (recovery) |
| POST | `/api/files/{id}/restore` | Restore from trash |
| DELETE | `/api/files/{id}` | Move to trash (soft delete) |
| DELETE | `/api/files/{id}/permanent` | Permanent delete |
| POST | `/api/files/presign/upload` | Presigned upload URL |
| POST | `/api/files/presign/confirm` | Confirm upload metadata |
| GET | `/api/files/presign/download/{id}` | Presigned download URL |
| GET | `/api/storage/stats` | Storage & backup monitoring |
| GET/PUT | `/api/backups/schedule` | Backup schedule |
| GET | `/api/backups/runs` | Backup history |
| POST | `/api/backups/run` | Run backup now |
| GET/PUT | `/api/settings/preferences` | User preferences |
| POST | `/api/settings/sync` | Record sync |

## Dashboard pages

| Route | Purpose |
|-------|---------|
| `/dashboard` | Cloud management overview |
| `/dashboard/files` | File browser |
| `/dashboard/upload` | Upload to cloud |
| `/dashboard/backups` | Automated backups |
| `/dashboard/sync` | Cloud synchronization |
| `/dashboard/recovery` | Disaster recovery / trash |
| `/dashboard/cloud` | Multi-cloud providers |
