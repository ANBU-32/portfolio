package com.portfolio.backend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "experiences")
public class Experience {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 128)
    private String id;

    @NotBlank(message = "Company is required")
    @Size(max = 200, message = "Company is too long")
    @Column(nullable = false, length = 200)
    private String company;

    @NotBlank(message = "Role is required")
    @Size(max = 200, message = "Role is too long")
    @Column(nullable = false, length = 200)
    private String role;

    @NotBlank(message = "Duration is required")
    @Size(max = 100, message = "Duration is too long")
    @Column(nullable = false, length = 100)
    private String duration;

    @Size(max = 200, message = "Location is too long")
    @Column(nullable = true, length = 200)
    private String location;

    @NotBlank(message = "Description is required")
    @Size(max = 5000, message = "Description is too long")
    @Column(nullable = false, length = 5000)
    private String description;

    @NotBlank(message = "Technologies is required")
    @Size(max = 500, message = "Technologies is too long")
    @Column(nullable = false, length = 500)
    private String technologies;
}
