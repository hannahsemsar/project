package org.example.library.dto;

public record AuthResponse(
        String token,
        UserResponse user
) {
}

