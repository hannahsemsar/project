package org.example.library.dto;

public record UserResponse(
        Long id,
        String username,
        String role,
        boolean enabled
) {
}

