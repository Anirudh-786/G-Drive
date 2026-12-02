package com.cfs.Auth_Service.service;

import com.cfs.Auth_Service.dto.*;
import com.cfs.Auth_Service.model.User;
import com.cfs.Auth_Service.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email().toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User email already registered");
        }
        User user = new User(request.name(), request.email().toLowerCase(), request.password());
        userRepository.save(user);

        String mockJwt = "mock-jwt-token-" + user.getId();
        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getStorageLimitBytes(),
                mockJwt
        );
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!user.getPassword().equals(request.password())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        String mockJwt = "mock-jwt-token-" + user.getId();
        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getStorageLimitBytes(),
                mockJwt
        );
    }

    public AuthResponse me(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getStorageLimitBytes(),
                "mock-jwt-token-" + user.getId()
        );
    }
}
