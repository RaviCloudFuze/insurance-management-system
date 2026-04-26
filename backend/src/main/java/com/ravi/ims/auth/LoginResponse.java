package com.ravi.ims.auth;

public record LoginResponse(
        String token,
        long expiresInMs,
        UserSummary user
) {
    public record UserSummary(Long id, String email, String fullName, String role) {}
}
