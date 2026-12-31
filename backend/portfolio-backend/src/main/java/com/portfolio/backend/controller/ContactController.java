package com.portfolio.backend.controller;

import com.portfolio.backend.entity.Contact;
import com.portfolio.backend.security.ContactRateLimiter;
import com.portfolio.backend.service.ContactService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService service;
    private final ContactRateLimiter rateLimiter;

    public ContactController(ContactService service, ContactRateLimiter rateLimiter) {
        this.service = service;
        this.rateLimiter = rateLimiter;
    }

    @GetMapping
    public List<Contact> getAllMessages() {
        return service.getAllMessages();
    }

    @PostMapping
    public Contact saveMessage(@Valid @RequestBody Contact contact, HttpServletRequest request) {
        String clientIp = resolveClientIp(request);
        if (!rateLimiter.allow(clientIp)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many requests");
        }
        return service.saveMessage(contact, clientIp);
    }

    @DeleteMapping("/{id}")
    public String deleteMessage(@PathVariable String id) {
        service.deleteMessage(id);
        return "Message deleted successfully";
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            String[] parts = forwarded.split(",");
            String last = parts[parts.length - 1].trim();
            if (last.matches("^[0-9a-fA-F:.]+$")) {
                return last;
            }
        }
        return request.getRemoteAddr();
    }
}
