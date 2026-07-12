package com.example.cloudstorage.controller;

import com.example.cloudstorage.model.BackupRun;
import com.example.cloudstorage.model.BackupSchedule;
import com.example.cloudstorage.service.BackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/backups")
@RequiredArgsConstructor
public class BackupController {

    private final BackupService backupService;

    @GetMapping("/schedule")
    public ResponseEntity<BackupSchedule> getSchedule(Authentication auth) {
        return ResponseEntity.ok(backupService.getOrCreateSchedule(auth.getName()));
    }

    @PutMapping("/schedule")
    public ResponseEntity<BackupSchedule> updateSchedule(
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        boolean enabled = body.get("enabled") != null && Boolean.TRUE.equals(body.get("enabled"));
        String frequency = body.get("frequency") != null ? body.get("frequency").toString() : "DAILY";
        int hour = body.get("hourOfDay") != null ? ((Number) body.get("hourOfDay")).intValue() : 2;
        return ResponseEntity.ok(backupService.updateSchedule(auth.getName(), enabled, frequency, hour));
    }

    @GetMapping("/runs")
    public ResponseEntity<List<BackupRun>> listRuns(Authentication auth) {
        return ResponseEntity.ok(backupService.listRuns(auth.getName()));
    }

    @PostMapping("/run")
    public ResponseEntity<BackupRun> runNow(Authentication auth) {
        return ResponseEntity.ok(backupService.runBackupNow(auth.getName()));
    }
}
