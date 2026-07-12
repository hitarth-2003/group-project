package com.example.cloudstorage.service;

import com.example.cloudstorage.model.*;
import com.example.cloudstorage.repository.BackupRunRepository;
import com.example.cloudstorage.repository.FileMetadataRepository;
import com.example.cloudstorage.repository.UserPreferencesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final StorageService storageService;
    private final BackupRunRepository backupRunRepository;
    private final FileMetadataRepository fileMetadataRepository;
    private final UserPreferencesRepository userPreferencesRepository;

    @Value("${cloudvault.storage-quota-bytes:10737418240}")
    private long storageQuotaBytes;

    public List<NotificationDTO> getNotifications(String username) {
        List<NotificationDTO> notifications = new ArrayList<>();

        UserPreferences prefs = userPreferencesRepository.findByOwnerUsername(username).orElse(null);

        StorageStatsDTO stats = storageService.getStats(username);
        double usagePct = stats.getQuotaBytes() > 0
                ? (double) stats.getUsedBytes() / stats.getQuotaBytes() * 100
                : 0;

        if (prefs == null || prefs.isStorageWarningEnabled()) {
            if (usagePct >= 80) {
                notifications.add(new NotificationDTO(
                        "storage-warning",
                        "storage",
                        "Storage almost full",
                        String.format("You've used %.0f%% of your storage quota.", usagePct),
                        LocalDateTime.now()
                ));
            }
        }

        backupRunRepository.findByOwnerUsernameOrderByStartedAtDesc(username).stream()
                .findFirst()
                .ifPresent(run -> {
                    if ("FAILED".equals(run.getStatus())) {
                        notifications.add(new NotificationDTO(
                                "backup-failed-" + run.getId(),
                                "backup",
                                "Backup failed",
                                run.getMessage() != null ? run.getMessage() : "Your last backup did not complete.",
                                run.getStartedAt()
                        ));
                    } else if ("SUCCESS".equals(run.getStatus()) && run.getCompletedAt() != null
                            && run.getCompletedAt().isAfter(LocalDateTime.now().minusDays(1))) {
                        notifications.add(new NotificationDTO(
                                "backup-success-" + run.getId(),
                                "backup",
                                "Backup completed",
                                run.getMessage() != null ? run.getMessage() : "Your files were backed up successfully.",
                                run.getCompletedAt()
                        ));
                    }
                });

        if (prefs == null || prefs.isUploadNotifications()) {
            LocalDateTime since = LocalDateTime.now().minusDays(7);
            fileMetadataRepository.findByOwnerUsernameAndDeletedAtIsNull(username).stream()
                    .filter(f -> f.getUploadedAt() != null && f.getUploadedAt().isAfter(since))
                    .sorted(Comparator.comparing(FileMetadata::getUploadedAt).reversed())
                    .limit(5)
                    .forEach(f -> notifications.add(new NotificationDTO(
                            "upload-" + f.getId(),
                            "upload",
                            "File uploaded",
                            f.getFileName() + " was added to your cloud storage.",
                            f.getUploadedAt()
                    )));
        }

        notifications.sort(Comparator.comparing(NotificationDTO::getCreatedAt).reversed());
        return notifications.stream().limit(20).toList();
    }
}
