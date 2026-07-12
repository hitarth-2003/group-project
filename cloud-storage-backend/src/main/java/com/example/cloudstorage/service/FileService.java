package com.example.cloudstorage.service;

import com.example.cloudstorage.model.*;
import com.example.cloudstorage.repository.FileMetadataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileService {

    private final S3Service s3Service;
    private final FileMetadataRepository fileMetadataRepository;

    // ── existing ──────────────────────────────────────────────────────────
    public String upload(MultipartFile file, String username) throws IOException {
        String s3Key = username + "/" + UUID.randomUUID() + "_" + file.getOriginalFilename();
        s3Service.uploadFile(s3Key, file);

        FileMetadata meta = new FileMetadata();
        meta.setFileName(file.getOriginalFilename());
        meta.setS3Key(s3Key);
        meta.setContentType(file.getContentType());
        meta.setFileSize(file.getSize());
        meta.setOwnerUsername(username);
        meta.setStorageProvider("AWS_S3");
        fileMetadataRepository.save(meta);
        return s3Key;
    }

    public List<FileMetadata> listFiles(String username) {
        return fileMetadataRepository.findByOwnerUsernameAndDeletedAtIsNull(username);
    }

    public List<FileMetadata> listTrash(String username) {
        return fileMetadataRepository.findByOwnerUsernameAndDeletedAtIsNotNull(username);
    }

    /** Soft-delete — file stays in S3 for disaster recovery */
    public void delete(Long fileId, String username) {
        FileMetadata meta = fileMetadataRepository
                .findByIdAndOwnerUsernameAndDeletedAtIsNull(fileId, username)
                .orElseThrow(() -> new RuntimeException("File not found"));
        meta.setDeletedAt(LocalDateTime.now());
        fileMetadataRepository.save(meta);
    }

    public void restore(Long fileId, String username) {
        FileMetadata meta = fileMetadataRepository
                .findByIdAndOwnerUsername(fileId, username)
                .orElseThrow(() -> new RuntimeException("File not found"));
        if (meta.getDeletedAt() == null) {
            throw new RuntimeException("File is not in trash");
        }
        meta.setDeletedAt(null);
        fileMetadataRepository.save(meta);
    }

    /** Permanent delete from S3 and database */
    public void permanentDelete(Long fileId, String username) {
        FileMetadata meta = fileMetadataRepository
                .findByIdAndOwnerUsername(fileId, username)
                .orElseThrow(() -> new RuntimeException("File not found"));
        s3Service.deleteFile(meta.getS3Key());
        fileMetadataRepository.delete(meta);
    }

    // ── NEW: presigned upload — step 1 ───────────────────────────────────
    public PresignedUploadResponse generateUploadUrl(
            PresignedUploadRequest req, String username) {

        // Build a unique S3 key for this upload
        String s3Key = username + "/"
                + UUID.randomUUID()
                + "_" + req.getFileName().replaceAll("[^a-zA-Z0-9._-]", "_");

        String uploadUrl = s3Service.generateUploadUrl(
                s3Key,
                req.getContentType(),
                req.getFileSize()
        );

        return new PresignedUploadResponse(uploadUrl, s3Key, UUID.randomUUID().toString());
    }

    // ── NEW: presigned upload — step 2 (save metadata after S3 upload) ───
    public FileMetadata confirmUpload(ConfirmUploadRequest req, String username) {
        FileMetadata meta = new FileMetadata();
        meta.setFileName(req.getFileName());
        meta.setS3Key(req.getS3Key());
        meta.setContentType(req.getContentType());
        meta.setFileSize(req.getFileSize());
        meta.setOwnerUsername(username);
        meta.setStorageProvider("AWS_S3");
        return fileMetadataRepository.save(meta);
    }

    // ── NEW: presigned download ───────────────────────────────────────────
    public String generateDownloadUrl(Long fileId, String username) {
        FileMetadata meta = fileMetadataRepository
                .findByIdAndOwnerUsernameAndDeletedAtIsNull(fileId, username)
                .orElseThrow(() -> new RuntimeException("File not found"));

        return s3Service.generateDownloadUrl(meta.getS3Key(), meta.getFileName());
    }
}
