package com.portfolio.backend.security;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTests {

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
}
