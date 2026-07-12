package com.example.cloudstorage.repository;

import com.example.cloudstorage.model.BackupSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BackupScheduleRepository extends JpaRepository<BackupSchedule, Long> {
    Optional<BackupSchedule> findByOwnerUsername(String ownerUsername);

    List<BackupSchedule> findByEnabledTrue();
}
