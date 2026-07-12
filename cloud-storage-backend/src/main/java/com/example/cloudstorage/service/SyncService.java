package com.example.cloudstorage.service;

import com.example.cloudstorage.model.FileMetadata;
import com.example.cloudstorage.model.SyncResultDTO;
import com.example.cloudstorage.model.UserPreferences;
import com.example.cloudstorage.repository.FileMetadataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SyncService {

    private final FileMetadataRepository fileMetadataRepository;
    private final S3Service s3Service;
    private final PreferencesService preferencesService;

    @Transactional
    public SyncResultDTO syncNow(String username) {
        UserPreferences prefs = preferencesService.getOrCreate(username);
        if (!prefs.isSyncEnabled()) {
            throw new RuntimeException("Sync is disabled. Enable sync to continue.");
        }

        List<FileMetadata> files = fileMetadataRepository.findByOwnerUsernameAndDeletedAtIsNull(username);
        int synced = 0;
        for (FileMetadata file : files) {
            if (s3Service.objectExists(file.getS3Key())) {
                synced++;
            }
        }

        prefs = preferencesService.recordSync(username);
        return new SyncResultDTO(
                prefs.getLastSyncAt(),
                files.size(),
                synced,
                "Synced " + synced + " of " + files.size() + " files with AWS S3"
        );
    }
}
