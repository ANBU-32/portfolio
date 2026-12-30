package com.portfolio.backend.entity;

import lombok.Data;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Data
@Entity
@Table(name = "skills")
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 128)
    private String id;

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name is too long")
    @Column(nullable = false, length = 100)
    private String name;

    @NotBlank(message = "Level is required")
    @Size(max = 100, message = "Level is too long")
    @Column(nullable = false, length = 100)
    private String level;

    @NotBlank(message = "Category is required")
    @Size(max = 100, message = "Category is too long")
    @Column(nullable = false, length = 100)
    private String category;

    @NotNull(message = "Proficiency is required")
    @Min(value = 0, message = "Proficiency must be at least 0")
    @Max(value = 100, message = "Proficiency must be at most 100")
    @Column(nullable = false)
    private Integer proficiency;

    @Size(max = 2048, message = "Icon URL is too long")
    @Column(length = 2048)
    private String icon;
}
