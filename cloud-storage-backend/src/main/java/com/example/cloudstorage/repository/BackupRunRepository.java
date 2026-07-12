package com.example.cloudstorage.repository;

import com.example.cloudstorage.model.BackupRun;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BackupRunRepository extends JpaRepository<BackupRun, Long> {
    List<BackupRun> findByOwnerUsernameOrderByStartedAtDesc(String ownerUsername);

    Optional<BackupRun> findByIdAndOwnerUsername(Long id, String ownerUsername);
}
