# Media Playback Backend — Product Requirements Document (PRD)

**Target**: Backend service only (NestJS + Postgres). Docker-ready. **No Socket.IO configuration included.**

**Created:** 2025-12-14

---

## 1. Purpose & Scope

This PRD describes the backend required for a media content playback application: multi-tenant support, admin uploads, user galleries, media streaming (server filesystem-first), JWT auth, simple RBAC (Admin/User), and soft/hard delete flows.

Scope (this document covers):

- Database schema (Postgres)
- NestJS module structure (recommended)
- Upload and fetch REST endpoints (API design, examples)
- Streaming endpoint (Range-supporting)
- Docker & docker-compose for POC

Out of scope:

- Socket.IO real-time control / pairing (explicitly excluded)
- Transcoding / HLS / CDN
- Frontend implementation details

---

## 2. Assumptions

- POC: server filesystem storage is used (`/mnt/media` or configured `MEDIA_ROOT`).
- Authentication: custom JWT (username/password) with `orgId` and `role` inside payload.
- Two roles: `ADMIN` and `USER` (binary permissions).
- Each request enforces `organization_id` scoping.
- Files may be up to ~10GB; single-region hosting.

---

## 3. High-level entities

- `organizations` — tenant entity
- `users` — user accounts (username/password hash, role, org association)
- `media` — uploaded media (video/image)

---

## 4. Database Schema (Postgres)

### 4.1 DDL (recommended)

```sql
-- Organizations
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  email TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('ADMIN','USER')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, username)
);

CREATE INDEX idx_users_org ON users(organization_id);

-- Media
CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES users(id),
  type TEXT NOT NULL CHECK (type IN ('VIDEO','IMAGE')),
  title TEXT NOT NULL,
  description TEXT,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_media_org ON media(organization_id);
CREATE INDEX idx_media_published ON media(organization_id, is_published, is_deleted);
```

### 4.2 Notes

- `file_path` is an absolute or relative server path (e.g. `/mnt/media/org_<orgId>/videos/<uuid>.mp4`).
- `uploaded_by` nullable if you support system uploads; for POC Admin will set this.
- Use `pgcrypto`/`gen_random_uuid()` or `uuid_generate_v4()` depending on Postgres extensions available.

---

## 5. Env vars

Recommended environment variables for the NestJS backend:

```
NODE_ENV=production
PORT=3000
JWT_SECRET=super-secret
JWT_EXPIRES_IN=1d
DATABASE_URL=postgres://user:pass@postgres:5432/media_db
MEDIA_ROOT=/var/media
MAX_UPLOAD_SIZE_BYTES=10737418240   # 10GB
```

---

## 6. API Design (REST)

Base URL: `https://api.example.com/v1`

All endpoints require JWT except `POST /auth/login`.

### Authorization

- JWT must include `orgId` and `role`.
- Example JWT payload (claims):

```json
{ "sub": "<userId>", "orgId": "<orgId>", "role": "ADMIN", "iat": 0, "exp": 0 }
```

### Errors

- 401 Unauthorized — missing/invalid token
- 403 Forbidden — role/org mismatch
- 404 Not Found — resource not found or not in org
- 400 Bad Request — validation errors

---

### 6.1 Auth

#### `POST /v1/auth/login`

Request (application/json):

```json
{ "username": "alice", "password": "secret", "organizationId": "org-uuid" }
```

Response (200):

```json
{ "accessToken": "<jwt>", "expiresIn": 86400 }
```

Notes:

- Authenticate user by `organization_id + username`.
- Return JWT containing `orgId` and `role`.

---

### 6.2 Organizations (Admins only)

#### `GET /v1/orgs` (Admin)

- List orgs — optional for super-admins. For POC, seeding orgs via admin DB is acceptable.

---

### 6.3 Users

#### `POST /v1/users` (Admin)

- Create a user within caller's `organization_id`.
- Input: `username`, `password`, `role`, `email`

#### `GET /v1/users` (Admin)

- List users in org

#### `GET /v1/users/:id` (Admin or self)

---

### 6.4 Media (Admin & User views)

#### `POST /v1/media` — Upload media (Admin only)

- `Content-Type: multipart/form-data`
- Form fields:
  - `file` — binary
  - `title` — string
  - `description` — string (optional)
  - `type` — `VIDEO` or `IMAGE` (server may infer from mime-type)

Server behavior:

- Verify caller role `ADMIN`.
- Validate file size <= `MAX_UPLOAD_SIZE_BYTES`.
- Create directories: `${MEDIA_ROOT}/org_<orgId>/{videos,images}`.
- Generate unique filename: `<uuid>.<ext>`.
- Move file to path and store record in `media` table.
- Return created media metadata (id, title, mime, size, created_at)

Response example (201):

```json
{
  "id": "media-uuid",
  "title": "Big Launch",
  "mime_type": "video/mp4",
  "size_bytes": 12345678,
  "is_published": true
}
```

Security:

- Enforce `organization_id` scoping on created DB record.

---

#### `GET /v1/media` — List media (User & Admin)

Query params:

- `?type=VIDEO|IMAGE` (optional)
- `?published=true|false` (optional)
- `?limit=20&offset=0`

Response (200): list of metadata (no file paths)

Example item:

```json
{
  "id": "...",
  "title": "...",
  "type": "VIDEO",
  "mime_type": "video/mp4",
  "size_bytes": 123,
  "is_published": true
}
```

Notes:

- Always filter by `organization_id` from JWT.
- Do not reveal internal `file_path` unless the caller is authorized and requesting streaming.

---

#### `GET /v1/media/:id` — Get metadata (User & Admin)

Response: media metadata

---

#### `GET /v1/media/:id/stream` — Stream video (User & Admin)

- Requires JWT
- Validates that `media.organization_id === orgId` from JWT and `is_deleted = false` and `is_published = true` (or `ADMIN` may bypass publish flag)
- Supports `Range` header for seeking
- Streams file from `file_path` using Node streaming (fs.createReadStream)
- Sets `Content-Type` to `mime_type` and `Accept-Ranges: bytes`

Example curl (partial download):

```bash
curl -H "Authorization: Bearer $JWT" -H "Range: bytes=0-" "https://api.example.com/v1/media/<id>/stream" --output video.mp4
```

Security notes:

- For large files, prefer streaming the response (do not load entire file in memory).

---

#### `PATCH /v1/media/:id/publish` — Toggle publish (Admin only)

Body:

```json
{ "is_published": true }
```

#### `DELETE /v1/media/:id` — Soft delete (Admin only)

- Sets `is_deleted = true`

#### `DELETE /v1/media/:id?hard=true` — Hard delete (Admin only)

- Removes DB row and deletes file from disk
- Must be confirmed server-side; ensure backups exist before hard delete

---

## 7. NestJS Module Structure (recommended)

```
backend/
├─ src/
│  ├─ app.module.ts
│  ├─ main.ts
│  ├─ common/
│  │  ├─ guards/
│  │  │  ├─ jwt-auth.guard.ts
│  │  │  └─ roles.guard.ts
│  │  ├─ interceptors/
│  │  └─ filters/
│  ├─ auth/
│  │  ├─ auth.module.ts
│  │  ├─ auth.controller.ts
│  │  ├─ auth.service.ts
│  │  ├─ jwt.strategy.ts
│  │  └─ dto/
│  ├─ users/
│  │  ├─ users.module.ts
│  │  ├─ users.service.ts
│  │  ├─ users.controller.ts
│  │  └─ entities/user.entity.ts
│  ├─ orgs/
│  │  └─ orgs.module.ts
│  ├─ media/
│  │  ├─ media.module.ts
│  │  ├─ media.controller.ts
│  │  ├─ media.service.ts
│  │  ├─ dto/
│  │  │  └─ upload-media.dto.ts
│  │  └─ entities/media.entity.ts
│  └─ config/
│     └─ configuration.ts
├─ Dockerfile
├─ docker-compose.yml
└─ package.json
```

Notes:

- Use dependency injection for `ConfigService`, `JwtService`, and DB repository.
- For DB integration use TypeORM or Prisma. Choose one and keep consistent across modules. Example below uses TypeORM entity shapes.

---

## 8. Example NestJS Code Snippets (conceptual)

> These are minimal, illustrative snippets; adapt for your framework choices (TypeORM) and coding style.

### 8.1 media.controller.ts (upload & stream)

```ts
import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
  Req,
  Get,
  Param,
  Res,
  Headers,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('v1/media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: UploadMediaDto,
    @Req() req,
  ) {
    const orgId = req.user.orgId;
    return this.mediaService.createAndSave(file, body, orgId, req.user.id);
  }

  @Get(':id/stream')
  @UseGuards(JwtAuthGuard)
  async stream(
    @Param('id') id: string,
    @Req() req,
    @Res() res,
    @Headers('range') range: string,
  ) {
    return this.mediaService.streamMedia(id, req.user, range, res);
  }
}
```

### 8.2 media.service.ts (streaming core idea)

```ts
async streamMedia(mediaId: string, user: JwtUser, rangeHeader: string, res) {
  const media = await this.mediaRepo.findOne({ where: { id: mediaId, organization_id: user.orgId } });
  if (!media || media.is_deleted) throw new NotFoundException();
  if (!media.is_published && user.role !== 'ADMIN') throw new ForbiddenException();

  const filePath = media.file_path;
  const stat = await fs.promises.stat(filePath);
  const total = stat.size;

  if (rangeHeader) {
    // parse Range header and stream partial content
    const parts = rangeHeader.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : total - 1;

    const chunkSize = (end - start) + 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': media.mime_type,
    });
    const stream = fs.createReadStream(filePath, { start, end });
    stream.pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': total,
      'Content-Type': media.mime_type,
    });
    fs.createReadStream(filePath).pipe(res);
  }
}
```

---

## 9. File/Folder layout for media storage

```
${MEDIA_ROOT}/
  org_<orgId>/
    videos/
      <uuid>.mp4
    images/
      <uuid>.jpg
```

---

## 10. Docker & docker-compose (POC)

### 10.1 Dockerfile (NestJS)

```dockerfile
# Use Node LTS
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --production
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["node", "dist/main.js"]
```

### 10.2 docker-compose.yml

```yaml
version: '3.8'
services:
  api:
    build: .
    container_name: media-api
    restart: unless-stopped
    env_file: .env
    environment:
      - DATABASE_URL=postgres://postgres:postgres@postgres:5432/media_db
      - MEDIA_ROOT=/var/media
    volumes:
      - ./media:/var/media
    ports:
      - '3000:3000'
    depends_on:
      - postgres

  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: media_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - '5432:5432'

volumes:
  pgdata:
```

Notes:

- `./media` is mounted to the container for persistence across restarts in POC.
- For EC2 deployment use an attached EBS mount to host `./media` on the host and mount into the container.

---

## 11. Security & Best Practices

- Store `JWT_SECRET` securely (AWS Secrets Manager / Parameter Store in production).
- Limit file upload size at both client and server.
- Sanitize filenames and do not accept arbitrary file paths from clients.
- Run the application with least privilege (dedicated unix user for process).
- Use HTTPS in front of the API.

---

## 12. Migration Path (filesystem → S3)

When moving to S3:

- Add S3 adapter for uploads (direct server upload or signed client upload).
- Replace streaming endpoint with signed, short-lived S3 URLs or proxy requests through API.
- Implement transcoding for HLS if adaptive streaming is required.

---

## 14. Checklist for Implementation (Step-by-step)

1. Bootstrap NestJS project with TypeORM and Postgres connection.
2. Implement authentication module (login, JWT strategy, guards).
3. Create organizations and users modules; seed initial org and admin user.
4. Implement media upload flow (multer), save to filesystem, DB insert.
5. Implement listing and metadata endpoints (pagination + org scoping).
6. Implement streaming endpoint with Range support and tests.
7. Implement publish toggle and soft-delete/hard-delete.
8. Create Dockerfile and docker-compose, mount media volume.
9. Add logging and basic health-check endpoint.
10. Deploy to EC2 with EBS volume attached for `/var/media`.

---

## 15. Appendix — Example curl flows

**Login**

```bash
curl -X POST https://api.example.com/v1/auth/login -H 'Content-Type: application/json' -d '{"username":"admin","password":"pass","organizationId":"<orgId>"}'
```

**Upload**

```bash
curl -X POST https://api.example.com/v1/media -H "Authorization: Bearer $JWT" -F "file=@./video.mp4" -F "title=Big Launch" -F "type=VIDEO"
```

**Stream**

```bash
curl -H "Authorization: Bearer $JWT" -H "Range: bytes=0-" "https://api.example.com/v1/media/<id>/stream" --output video.mp4
```

---

## 16. Open Questions / Future enhancements

- Add search filters (tags, date ranges).
- Add thumbnails generation for videos (on upload) to improve UX.
- Add signed URLs or reverse-proxy file requests when scaling storage.
- Add analytics hooks (view counts, watch-time) if usage increases.

---
