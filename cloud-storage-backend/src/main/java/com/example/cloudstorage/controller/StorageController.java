package com.example.cloudstorage.controller;

import com.example.cloudstorage.model.StorageStatsDTO;
import com.example.cloudstorage.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/storage")
@RequiredArgsConstructor
public class StorageController {

    private final StorageService storageService;

    @GetMapping("/stats")
    public ResponseEntity<StorageStatsDTO> stats(Authentication auth) {
        return ResponseEntity.ok(storageService.getStats(auth.getName()));
    }
}
