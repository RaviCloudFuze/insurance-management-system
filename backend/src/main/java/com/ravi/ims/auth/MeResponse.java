package com.ravi.ims.auth;

public record MeResponse(
        Long id,
        String email,
        String fullName,
        String role
) {
}
