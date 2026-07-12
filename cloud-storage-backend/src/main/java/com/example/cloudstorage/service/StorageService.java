package com.example.cloudstorage.service;

import com.example.cloudstorage.model.*;
import com.example.cloudstorage.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StorageService {

    private final FileMetadataRepository fileMetadataRepository;
    private final BackupRunRepository backupRunRepository;
    private final BackupScheduleRepository backupScheduleRepository;
    private final UserPreferencesRepository userPreferencesRepository;

    @Value("${cloudvault.storage-quota-bytes:10737418240}")
    private long storageQuotaBytes;

    public StorageStatsDTO getStats(String username) {
        List<FileMetadata> active = fileMetadataRepository.findByOwnerUsernameAndDeletedAtIsNull(username);
        long used = active.stream().mapToLong(f -> f.getFileSize() != null ? f.getFileSize() : 0).sum();

        BackupSchedule schedule = backupScheduleRepository.findByOwnerUsername(username).orElse(null);
        List<BackupRun> runs = backupRunRepository.findByOwnerUsernameOrderByStartedAtDesc(username);
        LocalDateTime lastBackup = runs.stream()
                .filter(r -> "SUCCESS".equals(r.getStatus()))
                .map(BackupRun::getCompletedAt)
                .findFirst()
                .orElse(null);

        UserPreferences prefs = userPreferencesRepository.findByOwnerUsername(username)
                .orElseGet(() -> defaultPreferences(username));

        return new StorageStatsDTO(
                used,
                storageQuotaBytes,
                (int) fileMetadataRepository.countByOwnerUsernameAndDeletedAtIsNull(username),
                (int) fileMetadataRepository.countByOwnerUsernameAndDeletedAtIsNotNull(username),
                runs.size(),
                schedule != null && schedule.isEnabled(),
                lastBackup,
                prefs.isSyncEnabled(),
                prefs.getLastSyncAt(),
                "AWS_S3"
        );
    }

    private UserPreferences defaultPreferences(String username) {
        UserPreferences p = new UserPreferences();
        p.setOwnerUsername(username);
        return p;
    }
}
