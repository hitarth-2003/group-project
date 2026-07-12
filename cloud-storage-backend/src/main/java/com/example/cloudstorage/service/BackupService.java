package com.example.cloudstorage.service;

import com.example.cloudstorage.model.*;
import com.example.cloudstorage.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class BackupService {

    private final BackupScheduleRepository scheduleRepository;
    private final BackupRunRepository runRepository;
    private final FileMetadataRepository fileMetadataRepository;
    private final S3Service s3Service;

    public BackupSchedule getOrCreateSchedule(String username) {
        return scheduleRepository.findByOwnerUsername(username)
                .orElseGet(() -> {
                    BackupSchedule s = new BackupSchedule();
                    s.setOwnerUsername(username);
                    s.setEnabled(true);
                    s.setFrequency("DAILY");
                    s.setHourOfDay(2);
                    s.setNextRunAt(LocalDateTime.now().plusHours(1));
                    return scheduleRepository.save(s);
                });
    }

    @Transactional
    public BackupSchedule updateSchedule(String username, boolean enabled, String frequency, int hourOfDay) {
        BackupSchedule schedule = getOrCreateSchedule(username);
        schedule.setEnabled(enabled);
        schedule.setFrequency(frequency != null ? frequency : "DAILY");
        schedule.setHourOfDay(Math.max(0, Math.min(23, hourOfDay)));
        if (schedule.getNextRunAt() == null) {
            schedule.setNextRunAt(LocalDateTime.now().plusHours(1));
        }
        return scheduleRepository.save(schedule);
    }

    public List<BackupRun> listRuns(String username) {
        return runRepository.findByOwnerUsernameOrderByStartedAtDesc(username);
    }

    @Transactional
    public BackupRun runBackupNow(String username) {
        return executeBackup(username);
    }

    @Transactional
    public BackupRun executeBackup(String username) {
        BackupRun run = new BackupRun();
        run.setOwnerUsername(username);
        run.setStatus("RUNNING");
        run.setStartedAt(LocalDateTime.now());
        run = runRepository.save(run);

        try {
            List<FileMetadata> files = fileMetadataRepository.findByOwnerUsernameAndDeletedAtIsNull(username);
            String prefix = "backups/" + username + "/" + run.getId() + "/";
            long totalBytes = 0;

            for (FileMetadata file : files) {
                String destKey = prefix + file.getId() + "_" + file.getFileName();
                s3Service.copyFile(file.getS3Key(), destKey);
                totalBytes += file.getFileSize() != null ? file.getFileSize() : 0;
            }

            run.setBackupPrefix(prefix);
            run.setFilesBackedUp(files.size());
            run.setTotalBytes(totalBytes);
            run.setStatus("SUCCESS");
            run.setCompletedAt(LocalDateTime.now());
            run.setMessage("Backed up " + files.size() + " files to AWS S3");

            BackupSchedule schedule = scheduleRepository.findByOwnerUsername(username).orElse(null);
            if (schedule != null) {
                schedule.setLastRunAt(LocalDateTime.now());
                schedule.setNextRunAt(computeNextRun(schedule));
                scheduleRepository.save(schedule);
            }
        } catch (Exception e) {
            log.error("Backup failed for {}", username, e);
            run.setStatus("FAILED");
            run.setCompletedAt(LocalDateTime.now());
            run.setMessage(e.getMessage());
        }

        return runRepository.save(run);
    }

    public LocalDateTime computeNextRun(BackupSchedule schedule) {
        LocalDateTime base = LocalDateTime.now().withMinute(0).withSecond(0).withNano(0);
        base = base.withHour(schedule.getHourOfDay());
        if ("WEEKLY".equalsIgnoreCase(schedule.getFrequency())) {
            return base.plusWeeks(1);
        }
        return base.plusDays(1);
    }

    public void processDueSchedules() {
        LocalDateTime now = LocalDateTime.now();
        for (BackupSchedule schedule : scheduleRepository.findByEnabledTrue()) {
            if (schedule.getNextRunAt() == null || !schedule.getNextRunAt().isAfter(now)) {
                executeBackup(schedule.getOwnerUsername());
            }
        }
    }
}
