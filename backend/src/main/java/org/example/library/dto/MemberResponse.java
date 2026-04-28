package org.example.library.dto;

public record MemberResponse(
        Long id,
        String fullName,
        String email,
        String phone
) {
}
