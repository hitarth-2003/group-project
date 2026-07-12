package com.example.cloudstorage.model;

import lombok.Data;

@Data
public class PresignedUploadRequest {

    private String fileName;      // "report.pdf"
    private String contentType;   // "application/pdf"
    private long fileSize;      // bytes
}
