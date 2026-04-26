package com.ravi.ims.security;

import com.ravi.ims.config.AppJwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;
import java.util.Map;

@Service
public class JwtService {

    private static final int MIN_KEY_BYTES = 32;

    private final String rawSecret;
    private final long expirationMs;
    private SecretKey key;

    public JwtService(AppJwtProperties props) {
        this.rawSecret = props.secret();
        this.expirationMs = props.expirationMs();
    }

    @PostConstruct
    void validateAndInit() {
        if (rawSecret == null || rawSecret.isBlank()) {
            throw new IllegalStateException(
                    "JWT_SECRET must be set. Configure the JWT_SECRET environment variable " +
                    "or set app.jwt.secret in your active Spring profile.");
        }
        if (expirationMs <= 0) {
            throw new IllegalStateException(
                    "JWT_EXPIRATION_MS must be a positive number of milliseconds (got " + expirationMs + ").");
        }

        byte[] keyBytes;
        try {
            keyBytes = Base64.getDecoder().decode(rawSecret);
        } catch (IllegalArgumentException ex) {
            keyBytes = rawSecret.getBytes(StandardCharsets.UTF_8);
        }

        if (keyBytes.length < MIN_KEY_BYTES) {
            throw new IllegalStateException(
                    "JWT_SECRET resolves to " + keyBytes.length + " bytes, but at least " +
                    MIN_KEY_BYTES + " are required for HS256 signing. " +
                    "Generate a strong secret with: openssl rand -base64 48");
        }

        this.key = Keys.hmacShaKeyFor(keyBytes);
    }

    public String generate(String subject, Map<String, Object> claims) {
        Date now = new Date();
        return Jwts.builder()
                .subject(subject)
                .claims(claims)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + expirationMs))
                .signWith(key)
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public long getExpirationMs() {
        return expirationMs;
    }
}
