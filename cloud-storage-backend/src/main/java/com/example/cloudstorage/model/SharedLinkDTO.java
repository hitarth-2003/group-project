package com.example.cloudstorage.model;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class SharedLinkDTO {
    private Long id;
    private String token;
    private Long fileId;
    private String fileName;
    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;
    private int views;
}
