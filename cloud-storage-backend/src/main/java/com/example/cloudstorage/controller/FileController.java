package com.example.cloudstorage.controller;

import com.example.cloudstorage.model.*;
import com.example.cloudstorage.service.FileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    // ── existing endpoints (keep these) ──────────────────────────────────
    @PostMapping("/upload")
    public ResponseEntity<String> upload(
            @RequestParam("file") MultipartFile file,
            Authentication auth) throws IOException {
        String key = fileService.upload(file, auth.getName());
        return ResponseEntity.ok("Uploaded: " + key);
    }

    @GetMapping("/list")
    public ResponseEntity<List<FileMetadata>> list(Authentication auth) {
        return ResponseEntity.ok(fileService.listFiles(auth.getName()));
    }

    @DeleteMapping("/{fileId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long fileId, Authentication auth) {
        fileService.delete(fileId, auth.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/trash")
    public ResponseEntity<List<FileMetadata>> trash(Authentication auth) {
        return ResponseEntity.ok(fileService.listTrash(auth.getName()));
    }

    @PostMapping("/{fileId}/restore")
    public ResponseEntity<Void> restore(
            @PathVariable Long fileId, Authentication auth) {
        fileService.restore(fileId, auth.getName());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{fileId}/permanent")
    public ResponseEntity<Void> permanentDelete(
            @PathVariable Long fileId, Authentication auth) {
        fileService.permanentDelete(fileId, auth.getName());
        return ResponseEntity.noContent().build();
    }

    // ── NEW: presigned upload flow ────────────────────────────────────────
    /**
     * Step 1 of 2: browser asks for a presigned PUT URL. Returns the URL +
     * s3Key to use.
     */
    @PostMapping("/presign/upload")
    public ResponseEntity<PresignedUploadResponse> presignUpload(
            @RequestBody PresignedUploadRequest req,
            Authentication auth) {

        PresignedUploadResponse response = fileService.generateUploadUrl(
                req, auth.getName()
        );
        return ResponseEntity.ok(response);
    }

    /**
     * Step 2 of 2: browser calls this AFTER uploading directly to S3. Saves the
     * file metadata to the database.
     */
    @PostMapping("/presign/confirm")
    public ResponseEntity<FileMetadata> confirmUpload(
            @RequestBody ConfirmUploadRequest req,
            Authentication auth) {

        FileMetadata saved = fileService.confirmUpload(req, auth.getName());
        return ResponseEntity.ok(saved);
    }

    /**
     * NEW: get a presigned GET URL for direct browser download. Browser
     * redirects to this URL — no bytes touch the server.
     */
    @GetMapping("/presign/download/{fileId}")
    public ResponseEntity<String> presignDownload(
            @PathVariable Long fileId,
            Authentication auth) {

        String url = fileService.generateDownloadUrl(fileId, auth.getName());
        return ResponseEntity.ok(url);
    }
}
