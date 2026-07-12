package com.example.cloudstorage.config;

import com.example.cloudstorage.service.BackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BackupScheduler {

    private final BackupService backupService;

    /** Check for due backup schedules every hour */
    @Scheduled(cron = "0 0 * * * *")
    public void runScheduledBackups() {
        backupService.processDueSchedules();
    }
}
