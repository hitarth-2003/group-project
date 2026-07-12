package com.example.cloudstorage.service;

import com.example.cloudstorage.model.*;
import com.example.cloudstorage.repository.FileMetadataRepository;
import com.example.cloudstorage.repository.SharedLinkRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SharedLinkService {

    private final SharedLinkRepository sharedLinkRepository;
    private final FileMetadataRepository fileMetadataRepository;
    private final S3Service s3Service;

    public List<SharedLinkDTO> listLinks(String username) {
        return sharedLinkRepository.findByOwnerUsernameOrderByCreatedAtDesc(username)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public SharedLinkDTO createLink(CreateSharedLinkRequest req, String username) {
        FileMetadata file = fileMetadataRepository
                .findByIdAndOwnerUsernameAndDeletedAtIsNull(req.getFileId(), username)
                .orElseThrow(() -> new RuntimeException("File not found"));

        SharedLink link = new SharedLink();
        link.setToken(UUID.randomUUID().toString().replace("-", ""));
        link.setFileId(file.getId());
        link.setFileName(file.getFileName());
        link.setOwnerUsername(username);

        if (req.getExpiresInDays() != null && req.getExpiresInDays() > 0) {
            link.setExpiresAt(LocalDateTime.now().plusDays(req.getExpiresInDays()));
        }

        return toDto(sharedLinkRepository.save(link));
    }

    @Transactional
    public void deleteLink(Long id, String username) {
        SharedLink link = sharedLinkRepository.findByIdAndOwnerUsername(id, username)
                .orElseThrow(() -> new RuntimeException("Shared link not found"));
        sharedLinkRepository.delete(link);
    }

    @Transactional
    public PublicShareResponse resolvePublicLink(String token) {
        SharedLink link = sharedLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Shared link not found"));

        if (link.getExpiresAt() != null && link.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Shared link has expired");
        }

        FileMetadata file = fileMetadataRepository.findById(link.getFileId())
                .filter(f -> f.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("File is no longer available"));

        link.setViews(link.getViews() + 1);
        sharedLinkRepository.save(link);

        String downloadUrl = s3Service.generateDownloadUrl(file.getS3Key(), file.getFileName());
        return new PublicShareResponse(file.getFileName(), downloadUrl);
    }

    private SharedLinkDTO toDto(SharedLink link) {
        return new SharedLinkDTO(
                link.getId(),
                link.getToken(),
                link.getFileId(),
                link.getFileName(),
                link.getCreatedAt(),
                link.getExpiresAt(),
                link.getViews()
        );
    }
}
