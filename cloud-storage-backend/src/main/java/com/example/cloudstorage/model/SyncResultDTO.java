package com.example.cloudstorage.model;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class SyncResultDTO {
    private LocalDateTime lastSyncAt;
    private int filesChecked;
    private int filesSynced;
    private String message;
}
