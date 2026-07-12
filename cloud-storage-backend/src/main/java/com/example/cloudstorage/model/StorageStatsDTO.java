package com.example.cloudstorage.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StorageStatsDTO {
    private long usedBytes;
    private long quotaBytes;
    private int fileCount;
    private int trashCount;
    private int backupCount;
    private boolean backupEnabled;
    private LocalDateTime lastBackupAt;
    private boolean syncEnabled;
    private LocalDateTime lastSyncAt;
    private String primaryProvider;
}
