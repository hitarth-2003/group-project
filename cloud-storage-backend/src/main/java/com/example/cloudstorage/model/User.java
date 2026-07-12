package com.example.cloudstorage.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = true)          // nullable — Google users have no password
    private String password;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = true)
    private String googleId;          // Google's unique sub identifier

    @Column(nullable = true)
    private String avatarUrl;         // Google profile picture URL

    @Column(nullable = false)
    private String provider = "local"; // "local" | "google"

    @CreationTimestamp
    private LocalDateTime createdAt;
}