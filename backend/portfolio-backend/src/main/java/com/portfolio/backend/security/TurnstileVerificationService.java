package com.portfolio.backend.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.util.Map;

@Service
public class TurnstileVerificationService {

    private final String secret;
    private final String expectedHostname;
    private final RestTemplate restTemplate;

    public TurnstileVerificationService(
            @Value("${app.turnstile.secret:}") String secret,
            @Value("${app.turnstile.expected-hostname:}") String expectedHostname) {
        this.secret = secret == null ? "" : secret.trim();
        this.expectedHostname = expectedHostname == null ? "" : expectedHostname.trim();
        org.springframework.http.client.SimpleClientHttpRequestFactory factory =
                new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(3));
        factory.setReadTimeout(Duration.ofSeconds(5));
        this.restTemplate = new RestTemplate(factory);
    }

    public boolean isEnabled() {
        return !secret.isBlank();
    }

    public boolean verify(String token, String remoteIp) {
        if (!isEnabled()) {
            return true;
        }
        if (token == null || token.isBlank()) {
            return false;
        }
        try {
            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("secret", secret);
            body.add("response", token.trim());
            if (remoteIp != null && !remoteIp.isBlank()) {
                body.add("remoteip", remoteIp.trim());
            }
            ResponseEntity<Map> response = restTemplate.postForEntity(
                    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
                    body,
                    Map.class);
            Map<?, ?> payload = response.getBody();
            Object success = payload == null ? null : payload.get("success");
            if (!Boolean.TRUE.equals(success)) {
                return false;
            }
            if (!expectedHostname.isBlank()) {
                Object hostname = payload.get("hostname");
                if (!(hostname instanceof String)
                        || !expectedHostname.equalsIgnoreCase(((String) hostname).trim())) {
                    return false;
                }
            }
            return true;
        } catch (Exception ignored) {
            return false;
        }
    }
}
