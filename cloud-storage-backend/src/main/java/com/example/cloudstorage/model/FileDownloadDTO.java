package com.example.cloudstorage.model;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class FileDownloadDTO {
    private String fileName;
    private byte[] data;
}
