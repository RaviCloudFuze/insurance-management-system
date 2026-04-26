package com.ravi.ims.security;

public record JwtPrincipal(Long id, String email, String role) {
}
