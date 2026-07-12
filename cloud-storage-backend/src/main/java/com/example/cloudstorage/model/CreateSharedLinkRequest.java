package com.example.cloudstorage.model;

import lombok.Data;

@Data
public class CreateSharedLinkRequest {
    private Long fileId;
    /** Optional expiry in days; null or 0 = no expiry */
    private Integer expiresInDays;
}
