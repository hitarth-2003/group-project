package com.example.cloudstorage.model;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PresignedUploadResponse {

    private String uploadUrl;   // PUT this URL directly from browser
    private String s3Key;       // save this, send back after upload completes
    private String fileId;      // UUID to correlate the upload
}
