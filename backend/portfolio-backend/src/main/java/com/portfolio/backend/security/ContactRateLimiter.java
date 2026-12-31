package com.portfolio.backend.security;

import org.springframework.stereotype.Component;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class ContactRateLimiter {

    private static final int MAX_REQUESTS = 5;
    private static final long WINDOW_MS = 10 * 60 * 1000L;
    private static final int CLEANUP_EVERY = 100;

    private final ConcurrentHashMap<String, Deque<Long>> requests = new ConcurrentHashMap<>();
    private final AtomicInteger counter = new AtomicInteger();

    public boolean allow(String clientIp) {
        String key = normalize(clientIp);
        long now = System.currentTimeMillis();
        Deque<Long> timestamps = requests.computeIfAbsent(key, ignored -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && now - timestamps.peekFirst() > WINDOW_MS) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= MAX_REQUESTS) {
                cleanupIfDue(now);
                return false;
            }
            timestamps.addLast(now);
        }
        cleanupIfDue(now);
        return true;
    }

    public void reset() {
        requests.clear();
        counter.set(0);
    }

    private void cleanupIfDue(long now) {
        if (counter.incrementAndGet() % CLEANUP_EVERY != 0) {
            return;
        }
        for (var entry : requests.entrySet()) {
            Deque<Long> timestamps = entry.getValue();
            synchronized (timestamps) {
                while (!timestamps.isEmpty() && now - timestamps.peekFirst() > WINDOW_MS) {
                    timestamps.pollFirst();
                }
                if (timestamps.isEmpty()) {
                    requests.remove(entry.getKey(), timestamps);
                }
            }
        }
    }

    private String normalize(String clientIp) {
        if (clientIp == null || clientIp.isBlank()) {
            return "unknown";
        }
        String candidate = clientIp.trim();
        if (candidate.matches("^[0-9a-fA-F:.]+$")) {
            return candidate.toLowerCase();
        }
        return candidate;
    }
}
