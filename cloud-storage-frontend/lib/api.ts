import axios from "axios";

// Read JWT directly from cookie on client side
function getToken(): string {
    if (typeof window === "undefined") return "";
    const match = document.cookie.match(/(?:^|;\s*)next-auth\.session-token=([^;]*)/);
    // For production (HTTPS) NextAuth uses __Secure- prefix
    const secureMatch = document.cookie.match(/(?:^|;\s*)__Secure-next-auth\.session-token=([^;]*)/);
    return match?.[1] || secureMatch?.[1] || "";
}

const api = axios.create({ baseURL: "/api" });

// Attach token on every request from the client
api.interceptors.request.use((config) => {
    // Token is passed via X-Session-Token header
    // The Next.js route handler will exchange it for the backend JWT
    return config;
});

export const register = (data: { username: string; email: string; password: string }) =>
    api.post("/auth/register", data);

export const login = async (data: { username: string; password: string }) => {
    const res = await api.post("/auth/login", data);
    return res.data;
};

export const listFiles = () => api.get("/files/list");

export const uploadFile = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/files/upload", formData);
};

export const downloadFile = async (fileId: number, fileName: string) => {
    const res = await api.get(`/files/download/${fileId}`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = url;
    a.setAttribute("download", fileName);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
};

export const deleteFile = (fileId: number) => api.delete(`/files/${fileId}`);

export const listTrash = () => api.get("/files/trash");
export const restoreFile = (fileId: number) => api.post(`/files/${fileId}/restore`);
export const permanentDeleteFile = (fileId: number) => api.delete(`/files/${fileId}/permanent`);

export const getStorageStats = () => api.get("/storage/stats");

export const getBackupSchedule = () => api.get("/backups/schedule");
export const updateBackupSchedule = (data: {
    enabled: boolean;
    frequency: string;
    hourOfDay: number;
}) => api.put("/backups/schedule", data);
export const listBackupRuns = () => api.get("/backups/runs");
export const runBackupNow = () => api.post("/backups/run");

export const getPreferences = () => api.get("/settings/preferences");
export const updatePreferences = (data: {
    syncEnabled?: boolean;
    storageWarningEnabled?: boolean;
    uploadNotifications?: boolean;
}) => api.put("/settings/preferences", data);
export const syncNow = () => api.post("/settings/sync");

export const listSharedLinks = () => api.get("/shared");
export const createSharedLink = (data: { fileId: number; expiresInDays?: number }) =>
    api.post("/shared", data);
export const deleteSharedLink = (id: number) => api.delete(`/shared/${id}`);

export const getNotifications = () => api.get("/notifications");

/**
 * Full presigned upload flow.
 * 1. Ask Spring Boot for a presigned PUT URL
 * 2. PUT the file bytes directly to S3
 * 3. Tell Spring Boot to save the metadata
 */
export async function uploadFilePresigned(
    file: File,
    onProgress?: (pct: number) => void
): Promise<void> {

    // Step 1 — get presigned URL from our backend
    const presignRes = await api.post("/files/presign/upload", {
        fileName: file.name,
        contentType: file.type || "application/octet-stream",
        fileSize: file.size,
    });

    const { uploadUrl, s3Key } = presignRes.data;

    // Step 2 — PUT directly to S3 (no auth header — the URL is already signed)
    await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl);
        xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable && onProgress) {
                onProgress(Math.round((e.loaded / e.total) * 100));
            }
        };

        xhr.onload = () => (xhr.status === 200 ? resolve() : reject(new Error(`S3 upload failed: ${xhr.status}`)));
        xhr.onerror = () => reject(new Error("Network error during S3 upload"));
        xhr.send(file);
    });

    // Step 3 — confirm: tell Spring Boot to save the metadata
    await api.post("/files/presign/confirm", {
        s3Key,
        fileName: file.name,
        contentType: file.type || "application/octet-stream",
        fileSize: file.size,
    });
}

/**
 * Get a presigned download URL and trigger browser download.
 * The file bytes never touch Next.js or Spring Boot.
 */
export async function downloadFilePresigned(
    fileId: number,
    fileName: string
): Promise<void> {
    const res = await api.get(`/files/presign/download/${fileId}`);
    const { url } = res.data;

    // Open in new tab — browser downloads directly from S3
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    a.remove();
}