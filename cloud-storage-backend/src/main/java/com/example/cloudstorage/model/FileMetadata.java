package com.example.cloudstorage.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "file_metadata")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FileMetadata {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false)
    private String s3Key;

    private String contentType;
    private Long fileSize;

    @Column(nullable = false)
    private String ownerUsername;

    @CreationTimestamp
    private LocalDateTime uploadedAt;

    /** Soft-delete for disaster recovery / trash */
    private LocalDateTime deletedAt;

    /** Primary cloud provider for this object */
    @Column(nullable = true)
    private String storageProvider = "AWS_S3";
}