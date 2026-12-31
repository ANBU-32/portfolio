package com.portfolio.backend.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "contacts")
public class Contact {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 128)
    private String id;

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name is too long")
    @Column(nullable = false, length = 100)
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Email is invalid")
    @Size(max = 254, message = "Email is too long")
    @Column(nullable = false, length = 254)
    private String email;

    @NotBlank(message = "Subject is required")
    @Size(max = 200, message = "Subject is too long")
    @Column(nullable = false, length = 200)
    private String subject;

    @NotBlank(message = "Message is required")
    @Size(max = 5000, message = "Message is too long")
    @Column(nullable = false, length = 5000)
    private String message;

    @Transient
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String honeypot;

    @Transient
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String turnstileToken;

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @PrePersist
    void setCreatedAtIfMissing() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}

