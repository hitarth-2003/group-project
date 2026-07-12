package com.example.cloudstorage.service;

import com.example.cloudstorage.model.UserPreferences;
import com.example.cloudstorage.repository.UserPreferencesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PreferencesService {

    private final UserPreferencesRepository repository;

    public UserPreferences getOrCreate(String username) {
        return repository.findByOwnerUsername(username)
                .orElseGet(() -> {
                    UserPreferences p = new UserPreferences();
                    p.setOwnerUsername(username);
                    p.setSyncEnabled(true);
                    return repository.save(p);
                });
    }

    @Transactional
    public UserPreferences update(String username, Boolean syncEnabled,
                                  Boolean storageWarningEnabled, Boolean uploadNotifications) {
        UserPreferences p = getOrCreate(username);
        if (syncEnabled != null) p.setSyncEnabled(syncEnabled);
        if (storageWarningEnabled != null) p.setStorageWarningEnabled(storageWarningEnabled);
        if (uploadNotifications != null) p.setUploadNotifications(uploadNotifications);
        return repository.save(p);
    }

    @Transactional
    public UserPreferences recordSync(String username) {
        UserPreferences p = getOrCreate(username);
        p.setLastSyncAt(LocalDateTime.now());
        return repository.save(p);
    }
}
