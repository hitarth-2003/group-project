package com.example.cloudstorage.service;

import com.example.cloudstorage.model.GoogleAuthRequest;
import com.example.cloudstorage.model.LoginRequest;
import com.example.cloudstorage.model.RegisterRequest;
import com.example.cloudstorage.model.User;
import com.example.cloudstorage.repository.UserRepository;
import com.example.cloudstorage.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository     userRepository;
    private final PasswordEncoder    passwordEncoder;
    private final JwtUtil            jwtUtil;
    private final AuthenticationManager authenticationManager;

    public void register(RegisterRequest req) {
        if (userRepository.existsByUsername(req.getUsername()))
            throw new RuntimeException("Username already taken");
        if (userRepository.existsByEmail(req.getEmail()))
            throw new RuntimeException("Email already registered");

        User user = new User();
        user.setUsername(req.getUsername());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setProvider("local");
        userRepository.save(user);
    }

    public String login(LoginRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getUsername(), req.getPassword())
        );
        return jwtUtil.generateToken(req.getUsername());
    }

    public String googleAuth(GoogleAuthRequest req) {
        // Check if user already exists by email
        User user = userRepository.findByEmail(req.getEmail())
                .orElse(null);

        if (user == null) {
            // First Google login — auto-register the user
            String username = generateUniqueUsername(req.getEmail(), req.getName());

            user = new User();
            user.setUsername(username);
            user.setEmail(req.getEmail());
            user.setPassword(null);             // no password for Google users
            user.setGoogleId(req.getGoogleId());
            user.setAvatarUrl(req.getPicture());
            user.setProvider("google");
            userRepository.save(user);

        } else {
            // Existing user — update Google fields if needed
            if (user.getGoogleId() == null) {
                user.setGoogleId(req.getGoogleId());
                user.setAvatarUrl(req.getPicture());
                user.setProvider("google");
                userRepository.save(user);
            }
        }

        // Issue JWT using username as subject
        return jwtUtil.generateToken(user.getUsername());
    }

    private String generateUniqueUsername(String email, String name) {
        // Try email prefix first: "john.doe@gmail.com" → "johndoe"
        String base = email.split("@")[0]
                .replaceAll("[^a-zA-Z0-9]", "")
                .toLowerCase();

        if (base.isEmpty()) {
            base = name != null
                    ? name.replaceAll("[^a-zA-Z0-9]", "").toLowerCase()
                    : "user";
        }

        // If taken, append numbers until unique
        String username = base;
        int counter = 1;
        while (userRepository.existsByUsername(username)) {
            username = base + counter++;
        }
        return username;
    }
}