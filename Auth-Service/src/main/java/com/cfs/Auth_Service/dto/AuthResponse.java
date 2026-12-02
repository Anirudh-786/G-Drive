package com.cfs.Auth_Service.dto;

import java.util.UUID;

public record AuthResponse(
    UUID id,
    String name,
    String email,
    String avatarUrl,
    long storageLimitBytes,
    String token
) {}
