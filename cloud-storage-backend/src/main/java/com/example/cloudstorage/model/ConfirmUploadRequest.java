package com.example.cloudstorage.model;

import lombok.Data;

@Data
public class ConfirmUploadRequest {

    private String s3Key;
    private String fileName;
    private String contentType;
    private long fileSize;
}
