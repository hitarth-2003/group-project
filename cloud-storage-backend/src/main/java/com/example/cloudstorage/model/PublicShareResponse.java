package com.example.cloudstorage.model;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PublicShareResponse {
    private String fileName;
    private String downloadUrl;
}
