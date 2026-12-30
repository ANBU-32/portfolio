package com.portfolio.backend.security;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTests {

    private static final String SECRET =
            "test-secret-that-is-at-least-32-bytes-long";

    @Test
    void rejectsWeakJwtSecret() {
        assertThatThrownBy(() ->
                new JwtService("too-short", 86400000)
        ).isInstanceOf(IllegalStateException.class)
                .hasMessage("JWT_SECRET must be at least 32 bytes");
    }

    @Test
    void rejectsInvalidExpiration() {
        assertThatThrownBy(() ->
                new JwtService(
                        "test-secret-that-is-at-least-32-bytes-long",
                        0
                )
        ).isInstanceOf(IllegalStateException.class)
                .hasMessage("JWT_EXPIRATION_MS must be greater than zero");
    }

    @Test
    void extractsUsernameFromValidTokenWithExpiration() {
        JwtService service = new JwtService(SECRET, 86400000);

        String token = service.generateToken("admin");

        assertThat(service.extractUsername(token)).isEqualTo("admin");
    }

    @Test
    void rejectsSignedTokenWithoutExpiration() {
        JwtService service = new JwtService(SECRET, 86400000);
        SecretKey key = Keys.hmacShaKeyFor(
                SECRET.getBytes(StandardCharsets.UTF_8)
        );
        String token = Jwts.builder()
                .subject("admin")
                .signWith(key)
                .compact();

        assertThatThrownBy(() -> service.extractUsername(token))
                .isInstanceOf(JwtException.class)
                .hasMessage("JWT expiration claim is required");
    }

    @Test
    void rejectsExpiredToken() {
        JwtService service = new JwtService(SECRET, 86400000);
        SecretKey key = Keys.hmacShaKeyFor(
                SECRET.getBytes(StandardCharsets.UTF_8)
        );
        String token = Jwts.builder()
                .subject("admin")
                .expiration(new Date(System.currentTimeMillis() - 1000))
                .signWith(key)
                .compact();

        assertThatThrownBy(() -> service.extractUsername(token))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void rejectsTokenSignedWithAnotherKey() {
        JwtService service = new JwtService(SECRET, 86400000);
        SecretKey wrongKey = Keys.hmacShaKeyFor(
                "different-test-signing-key-with-enough-bytes"
                        .getBytes(StandardCharsets.UTF_8)
        );
        String token = Jwts.builder()
                .subject("admin")
                .expiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(wrongKey)
                .compact();

        assertThatThrownBy(() -> service.extractUsername(token))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void rejectsMalformedToken() {
        JwtService service = new JwtService(SECRET, 86400000);

        assertThatThrownBy(() ->
                service.extractUsername("not-a-jwt")
        ).isInstanceOf(JwtException.class);
    }
}
