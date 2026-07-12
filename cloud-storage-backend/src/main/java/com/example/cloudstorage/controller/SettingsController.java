package com.example.cloudstorage.controller;

import com.example.cloudstorage.model.SyncResultDTO;
import com.example.cloudstorage.model.UserPreferences;
import com.example.cloudstorage.service.PreferencesService;
import com.example.cloudstorage.service.SyncService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final PreferencesService preferencesService;
    private final SyncService syncService;

    @GetMapping("/preferences")
    public ResponseEntity<UserPreferences> getPreferences(Authentication auth) {
        return ResponseEntity.ok(preferencesService.getOrCreate(auth.getName()));
    }

    @PutMapping("/preferences")
    public ResponseEntity<UserPreferences> updatePreferences(
            @RequestBody Map<String, Boolean> body,
            Authentication auth) {
        return ResponseEntity.ok(preferencesService.update(
                auth.getName(),
                body.get("syncEnabled"),
                body.get("storageWarningEnabled"),
                body.get("uploadNotifications")
        ));
    }

    @PostMapping("/sync")
    public ResponseEntity<SyncResultDTO> syncNow(Authentication auth) {
        return ResponseEntity.ok(syncService.syncNow(auth.getName()));
    }
}
