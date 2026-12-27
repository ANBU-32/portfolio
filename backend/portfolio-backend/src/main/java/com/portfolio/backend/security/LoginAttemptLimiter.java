package com.portfolio.backend.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Process-local failed-login limiter. State is independent in each JVM;
 * distributed deployments require a shared store.
 */
@Component
public class LoginAttemptLimiter {

    private final int maxFailedAttempts;
    private final long windowMillis;
    private final int maxClientEntries;
    private final Clock clock;
    private final LinkedHashMap<String, AttemptWindow> attempts;

    @Autowired
    public LoginAttemptLimiter(
            @Value("${app.login.max-failed-attempts:5}")
            int maxFailedAttempts,
            @Value("${app.login.window-ms:900000}")
            long windowMillis,
            @Value("${app.login.max-client-entries:10000}")
            int maxClientEntries) {
        this(
                maxFailedAttempts,
                windowMillis,
                maxClientEntries,
                Clock.systemUTC()
        );
    }

    LoginAttemptLimiter(
            int maxFailedAttempts,
            long windowMillis,
            int maxClientEntries,
            Clock clock) {

        if (maxFailedAttempts <= 0) {
            throw new IllegalArgumentException(
                    "Maximum failed attempts must be greater than zero"
            );
        }

        if (windowMillis <= 0) {
            throw new IllegalArgumentException(
                    "Login attempt window must be greater than zero"
            );
        }

        if (maxClientEntries <= 0) {
            throw new IllegalArgumentException(
                    "Maximum client entries must be greater than zero"
            );
        }

        this.maxFailedAttempts = maxFailedAttempts;
        this.windowMillis = windowMillis;
        this.maxClientEntries = maxClientEntries;
        this.clock = clock;
        this.attempts = new LinkedHashMap<>(16, 0.75f, true);
    }

    public synchronized boolean isBlocked(String clientKey) {
        cleanupExpiredEntries();
        AttemptWindow attemptWindow = attempts.get(clientKey);

        if (attemptWindow == null) {
            return false;
        }

        return attemptWindow.failures >= maxFailedAttempts;
    }

    public synchronized boolean tryRecordFailure(String clientKey) {
        cleanupExpiredEntries();
        long now = clock.millis();
        AttemptWindow existing = attempts.get(clientKey);

        if (existing != null && existing.failures >= maxFailedAttempts) {
            return false;
        }

        if (existing == null) {
            if (attempts.size() >= maxClientEntries
                    && !evictUnblockedEntry()) {
                return false;
            }

            attempts.put(clientKey, new AttemptWindow(now, 1));
            return true;
        }

        attempts.put(
                clientKey,
                new AttemptWindow(
                        existing.firstFailureMillis,
                        existing.failures + 1
                )
        );
        return true;
    }

    private boolean evictUnblockedEntry() {
        Iterator<Map.Entry<String, AttemptWindow>> iterator =
                attempts.entrySet().iterator();

        while (iterator.hasNext()) {
            Map.Entry<String, AttemptWindow> entry = iterator.next();

            if (entry.getValue().failures < maxFailedAttempts) {
                iterator.remove();
                return true;
            }
        }

        return false;
    }

    public synchronized void reset(String clientKey) {
        attempts.remove(clientKey);
    }

    public synchronized void clear() {
        attempts.clear();
    }

    synchronized int trackedClientCount() {
        return attempts.size();
    }

    private void cleanupExpiredEntries() {
        long now = clock.millis();
        Iterator<AttemptWindow> iterator = attempts.values().iterator();

        while (iterator.hasNext()) {
            AttemptWindow attemptWindow = iterator.next();

            if (now - attemptWindow.firstFailureMillis >= windowMillis) {
                iterator.remove();
            }
        }
    }

    private static final class AttemptWindow {
        private final long firstFailureMillis;
        private final int failures;

        private AttemptWindow(long firstFailureMillis, int failures) {
            this.firstFailureMillis = firstFailureMillis;
            this.failures = failures;
        }
    }
}
