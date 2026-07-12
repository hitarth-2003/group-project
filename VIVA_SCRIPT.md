# CloudVault — Viva Presentation Script

Use this as a speaking guide. Adjust timing to your examiner’s format (typically 5–10 minutes + Q&A).

---

## PART 1 — Opening (≈ 45 seconds)

> Good morning/afternoon, sir/madam.
>
> My project is **CloudVault — a Unified Multi-Cloud Storage and Backup Platform**.
>
> The problem I addressed is that users usually manage file storage, backups, and recovery using separate tools. CloudVault solves this by providing **one centralized web dashboard** where users can upload files to the cloud, schedule automated backups, recover deleted data, share files securely, and monitor storage usage — all in one place.
>
> The system is built using **Next.js** for the frontend, **Spring Boot** for the backend REST API, **PostgreSQL** for metadata, and **AWS S3** for actual file storage.

---

## PART 2 — Architecture (≈ 1 minute)

> CloudVault follows a **three-tier architecture**.
>
> **First**, the **Presentation Layer** — our Next.js React application running on port 3000. This is what the user sees: login, dashboard, file upload, backups, sync, and recovery pages.
>
> **Second**, the **Application Layer** — Spring Boot REST API on port 8080. It handles authentication, business logic, backup scheduling, and communication with AWS S3.
>
> **Third**, the **Data Layer** — PostgreSQL stores structured data like users, file metadata, backup schedules, and shared links. The **actual file bytes** are stored in **AWS S3**, not in the database. This is important because it makes the system scalable — the server does not need to handle large file transfers for every upload and download.
>
> Between the browser and Spring Boot, Next.js API routes act as a **proxy**. They attach the JWT token from the user session and forward requests securely to the backend.

**[If drawing on board: Browser → Next.js → Spring Boot → PostgreSQL + AWS S3]**

---

## PART 3 — Technology Stack (≈ 45 seconds)

> For the frontend, I used **Next.js with TypeScript and Tailwind CSS** for a responsive, modern UI.
>
> Authentication on the frontend uses **NextAuth.js**, which supports both **username/password login** and **Google OAuth**.
>
> On the backend, I used **Spring Boot with Spring Security and JWT** for stateless API authentication. **Spring Data JPA with Hibernate** manages database operations on **PostgreSQL**.
>
> For cloud storage, I integrated the **AWS SDK** with **S3 presigned URLs**, so files upload and download directly to and from S3 without passing through our server.

---

## PART 4 — Core Features (≈ 2 minutes)

> Let me explain the main modules.
>
> **1. File Storage**  
> Users can upload files using drag-and-drop. The primary upload method uses **presigned URLs**: the backend generates a temporary signed URL, the browser uploads directly to S3, and then the backend saves file metadata in PostgreSQL. This is efficient and industry-standard.
>
> Users can list, search, download, and delete files. Delete is a **soft delete** — the file moves to recovery trash but remains in S3 until permanently deleted or restored.
>
> **2. Automated Backups**  
> Users can schedule **daily or weekly** backups. A Spring **scheduled job** runs every hour and triggers backups when due. Backups copy files within S3 to a separate backup prefix. Users can also run a backup manually. Each run is logged with status, file count, and size.
>
> **3. Cloud Sync**  
> The sync feature verifies that files in the database still exist in S3 using AWS head-object checks, then updates the last sync timestamp. This ensures metadata and cloud storage stay consistent.
>
> **4. Disaster Recovery**  
> Deleted files go to a **recovery trash** for restore. Additionally, **S3 backup snapshots** provide a second layer of protection if data is lost.
>
> **5. Shared Links**  
> Users can generate shareable links for files with optional expiry. Anyone with the link gets a presigned download URL. The owner can revoke the link at any time.
>
> **6. Monitoring & Notifications**  
> The dashboard shows storage quota usage, file counts, and backup status. The notification bell shows alerts like storage warnings, backup results, and recent uploads.

---

## PART 5 — Live Demo Script (≈ 2–3 minutes)

> Now I will demonstrate the working system.
>
> **Step 1 — Login**  
> I open the application and log in using credentials or Google OAuth. NextAuth creates a session and obtains a JWT from the Spring Boot backend.
>
> **Step 2 — Dashboard**  
> Here we see the cloud management dashboard: storage usage, recent files, and upload panel.
>
> **Step 3 — Upload**  
> I drag a file into the upload area. The app requests a presigned URL, uploads directly to S3, confirms with the backend, and the file appears in the list.
>
> **Step 4 — My Files**  
> I open My Files, use the search bar to filter by name, and download a file using a presigned download URL.
>
> **Step 5 — Backups**  
> On the Backups page, I show the schedule settings and run a backup. The history section shows success or failure with details.
>
> **Step 6 — Recovery**  
> I delete a file, then open Disaster Recovery to show it in trash and restore it.
>
> **Step 7 — Shared Link**  
> I create a share link, copy the URL, and show that it opens a public download page without login.
>
> **Step 8 — Sync & Notifications**  
> On the Sync page, I click Sync Now. The bell icon shows notifications for storage and backup events.

---

## PART 6 — Database Design (≈ 45 seconds)

> PostgreSQL stores six main entities:
>
> - **Users** — authentication data  
> - **File metadata** — filename, S3 key, size, owner, soft-delete timestamp, storage provider  
> - **Backup schedule** — frequency, enabled flag, next run time  
> - **Backup runs** — history of each backup execution  
> - **User preferences** — sync and notification settings  
> - **Shared links** — token, file reference, expiry, view count  
>
> File content is never stored in the database — only metadata and S3 keys. This separation keeps the database fast and the storage scalable.

---

## PART 7 — Security (≈ 45 seconds)

> Security is implemented at multiple levels.
>
> Passwords are hashed with **BCrypt**. APIs are protected with **JWT tokens** validated by a Spring Security filter. Each user can only access their own files — queries are filtered by the authenticated username.
>
> **Presigned URLs** are time-limited and scoped to one S3 object, so we never expose AWS credentials to the browser.
>
> Public access is allowed only for auth endpoints and public share link resolution. Everything else requires authentication.
>
> CORS is configured to allow requests only from the frontend origin.

---

## PART 8 — Closing (≈ 30 seconds)

> In conclusion, CloudVault is a unified platform that combines **cloud file storage, automated backups, sync verification, disaster recovery, file sharing, and monitoring** in one dashboard.
>
> Currently **AWS S3** is fully integrated as the primary provider. Azure and Google Cloud are planned for future multi-cloud support.
>
> This project gave me practical experience in full-stack development, cloud integration, REST API design, JWT security, and scalable file storage architecture.
>
> Thank you. I am ready for your questions.

---

## PART 9 — 2-Minute Short Version (If Time Is Limited)

> Good morning/afternoon. My project is **CloudVault**, a unified cloud storage and backup platform.
>
> It uses **Next.js** for the frontend, **Spring Boot** for APIs, **PostgreSQL** for metadata, and **AWS S3** for file storage.
>
> Users can upload files via **presigned URLs** directly to S3, manage files from a dashboard, schedule **automated backups**, **restore deleted files** from trash, **share files** via secure links, and **monitor storage** with notifications.
>
> The architecture is three-tier: browser → Next.js proxy → Spring Boot → PostgreSQL + S3. Security uses JWT, BCrypt, and owner-scoped access.
>
> I will now demonstrate login, upload, file management, backup, recovery, and sharing. Thank you.

---

## PART 10 — Quick Q&A Answers (Memorize These)

| Question | Answer |
|----------|--------|
| Why S3 instead of storing files in DB? | S3 is built for large object storage — cheaper, scalable, and faster than storing blobs in PostgreSQL. |
| What is a presigned URL? | A temporary AWS-signed URL that lets the client upload/download one specific S3 object without exposing AWS keys. |
| Why soft delete? | Allows recovery from trash; supports disaster recovery without immediately losing data from S3. |
| How do backups work? | S3 copyObject copies each file to `backups/{user}/{runId}/`; metadata stored in backup_run table. |
| Sync vs backup? | Sync verifies files exist in cloud; backup creates separate snapshot copies for disaster recovery. |
| How does Google login work? | NextAuth → Spring `/api/auth/google` → create/find user → return JWT → stored in session. |
| What is Next.js API route role? | BFF proxy: adds JWT from session and forwards to Spring Boot securely. |
| Storage quota? | Default 10 GB, configured in application.yml; usage calculated from file sizes. |
| Multi-cloud status? | AWS S3 active; Azure/GCS shown as planned in UI for future expansion. |
| Main limitation? | True multi-device sync and Azure/GCS backends are not fully implemented yet. |

---

## PART 11 — Demo Checklist (Before Viva)

- [ ] PostgreSQL running
- [ ] Spring Boot running on port **8080**
- [ ] Next.js running on port **3000** (`npm run dev`)
- [ ] AWS credentials configured in `application.yml`
- [ ] Test user account ready (or Google OAuth configured)
- [ ] At least one file uploaded for demo
- [ ] Backup page loads without errors
- [ ] Shared link creation works

---

## PART 12 — If Something Fails During Demo

> "The backend service may need a restart — the architecture and flow remain the same: the frontend requests a presigned URL, uploads to S3, and confirms metadata with Spring Boot. I can explain the code path while the service starts."

Stay calm. Examiners often care more about **understanding** than a perfect live demo.
