package com.portfolio.backend.security;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;

class LoginAttemptLimiterTests {

    @Test
    void concurrentFailuresCannotExceedConfiguredLimit() throws Exception {
        LoginAttemptLimiter limiter =
                new LoginAttemptLimiter(3, 1000, 100, Clock.systemUTC());
        ExecutorService executor = Executors.newFixedThreadPool(12);

        try {
            AtomicInteger accepted = new AtomicInteger();
            Future<?>[] futures = new Future<?>[20];

            for (int i = 0; i < futures.length; i++) {
                futures[i] = executor.submit(() -> {
                    if (limiter.tryRecordFailure("shared-client")) {
                        accepted.incrementAndGet();
                    }
                });
            }

            for (Future<?> future : futures) {
                future.get();
            }

            assertThat(accepted.get()).isEqualTo(3);
            assertThat(limiter.isBlocked("shared-client")).isTrue();
        } finally {
            executor.shutdownNow();
        }
    }

    @Test
    void expiredEntriesAreRemoved() {
        MutableClock clock = new MutableClock();
        LoginAttemptLimiter limiter =
                new LoginAttemptLimiter(3, 100, 100, clock);

        limiter.tryRecordFailure("expired-client");
        assertThat(limiter.trackedClientCount()).isEqualTo(1);

        clock.advanceMillis(100);

        assertThat(limiter.isBlocked("expired-client")).isFalse();
        assertThat(limiter.trackedClientCount()).isZero();
    }

    @Test
    void blockedClientSurvivesCachePressure() {
        LoginAttemptLimiter limiter =
                new LoginAttemptLimiter(2, 1000, 3, Clock.systemUTC());

        assertThat(limiter.tryRecordFailure("blocked-client")).isTrue();
        assertThat(limiter.tryRecordFailure("blocked-client")).isTrue();
        assertThat(limiter.isBlocked("blocked-client")).isTrue();

        assertThat(limiter.tryRecordFailure("client-two")).isTrue();
        assertThat(limiter.tryRecordFailure("client-three")).isTrue();

        assertThat(limiter.isBlocked("blocked-client")).isTrue();
        assertThat(limiter.trackedClientCount()).isEqualTo(3);
    }

    @Test
    void fullCacheOfBlockedClientsRejectsNewEntries() {
        LoginAttemptLimiter limiter =
                new LoginAttemptLimiter(1, 1000, 2, Clock.systemUTC());

        assertThat(limiter.tryRecordFailure("blocked-one")).isTrue();
        assertThat(limiter.isBlocked("blocked-one")).isTrue();
        assertThat(limiter.tryRecordFailure("blocked-two")).isTrue();
        assertThat(limiter.isBlocked("blocked-two")).isTrue();

        assertThat(limiter.tryRecordFailure("new-client")).isFalse();
        assertThat(limiter.isBlocked("new-client")).isFalse();
        assertThat(limiter.trackedClientCount()).isEqualTo(2);
    }

    @Test
    void expiredEntriesCanBeEvictedForNewClients() {
        MutableClock clock = new MutableClock();
        LoginAttemptLimiter limiter =
                new LoginAttemptLimiter(2, 100, 2, clock);

        limiter.tryRecordFailure("expired-client");
        limiter.tryRecordFailure("active-client");
        clock.advanceMillis(100);

        assertThat(limiter.tryRecordFailure("new-client")).isTrue();
        assertThat(limiter.trackedClientCount()).isEqualTo(1);
        assertThat(limiter.isBlocked("new-client")).isFalse();
    }

    private static final class MutableClock extends Clock {
        private Instant instant = Instant.parse("2026-01-01T00:00:00Z");

        @Override
        public ZoneOffset getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return instant;
        }

        private void advanceMillis(long millis) {
            instant = instant.plusMillis(millis);
        }
    }
}
