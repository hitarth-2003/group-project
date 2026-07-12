package com.example.cloudstorage.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "backup_runs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BackupRun {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String ownerUsername;

    @CreationTimestamp
    private LocalDateTime startedAt;

    private LocalDateTime completedAt;

    /** SUCCESS, FAILED, RUNNING */
    @Column(nullable = false)
    private String status = "RUNNING";

    private int filesBackedUp;

    private long totalBytes;

    @Column(length = 512)
    private String message;

    /** AWS_S3 backup prefix for this snapshot */
    private String backupPrefix;
}
