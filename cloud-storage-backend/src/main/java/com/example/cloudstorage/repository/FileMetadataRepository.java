package com.example.cloudstorage.repository;

import com.example.cloudstorage.model.FileMetadata;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FileMetadataRepository extends JpaRepository<FileMetadata, Long> {
    List<FileMetadata> findByOwnerUsernameAndDeletedAtIsNull(String ownerUsername);

    List<FileMetadata> findByOwnerUsernameAndDeletedAtIsNotNull(String ownerUsername);

    Optional<FileMetadata> findByIdAndOwnerUsernameAndDeletedAtIsNull(Long id, String ownerUsername);

    Optional<FileMetadata> findByIdAndOwnerUsername(Long id, String ownerUsername);

    long countByOwnerUsernameAndDeletedAtIsNull(String ownerUsername);

    long countByOwnerUsernameAndDeletedAtIsNotNull(String ownerUsername);
}
