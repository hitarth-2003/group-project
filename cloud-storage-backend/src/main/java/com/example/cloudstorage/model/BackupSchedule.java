package com.example.cloudstorage.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "backup_schedules")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BackupSchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String ownerUsername;

    @Column(nullable = false)
    private boolean enabled = true;

    /** DAILY or WEEKLY */
    @Column(nullable = false)
    private String frequency = "DAILY";

    @Column(nullable = false)
    private int hourOfDay = 2;

    private LocalDateTime lastRunAt;

    private LocalDateTime nextRunAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
