package com.example.cloudstorage.controller;

import com.example.cloudstorage.model.*;
import com.example.cloudstorage.service.SharedLinkService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shared")
@RequiredArgsConstructor
public class SharedLinkController {

    private final SharedLinkService sharedLinkService;

    @GetMapping
    public ResponseEntity<List<SharedLinkDTO>> list(Authentication auth) {
        return ResponseEntity.ok(sharedLinkService.listLinks(auth.getName()));
    }

    @PostMapping
    public ResponseEntity<SharedLinkDTO> create(
            @RequestBody CreateSharedLinkRequest req,
            Authentication auth) {
        return ResponseEntity.ok(sharedLinkService.createLink(req, auth.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        sharedLinkService.deleteLink(id, auth.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/public/{token}")
    public ResponseEntity<PublicShareResponse> resolvePublic(@PathVariable String token) {
        return ResponseEntity.ok(sharedLinkService.resolvePublicLink(token));
    }
}
