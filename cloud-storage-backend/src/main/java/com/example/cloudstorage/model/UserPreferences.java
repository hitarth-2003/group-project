package com.example.cloudstorage.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_preferences")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserPreferences {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String ownerUsername;

    private boolean syncEnabled = true;

    private LocalDateTime lastSyncAt;

    private boolean storageWarningEnabled = true;

    private boolean uploadNotifications = true;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
