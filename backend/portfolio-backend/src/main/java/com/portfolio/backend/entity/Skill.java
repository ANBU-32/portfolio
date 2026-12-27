package com.portfolio.backend.entity;

import lombok.Data;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "skills")
public class Skill {

    @Id
    private String id;

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name is too long")
    private String name;

    @NotBlank(message = "Level is required")
    @Size(max = 100, message = "Level is too long")
    private String level;

    @NotBlank(message = "Category is required")
    @Size(max = 100, message = "Category is too long")
    private String category;

    @NotNull(message = "Proficiency is required")
    @Min(value = 0, message = "Proficiency must be at least 0")
    @Max(value = 100, message = "Proficiency must be at most 100")
    private Integer proficiency;

    @Size(max = 2048, message = "Icon URL is too long")
    private String icon;
}