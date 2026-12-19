package com.portfolio.backend.entity;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "skills")
public class Skill {

    @Id
    private String id;

    @NotBlank
    @Size(max = 100)
    private String name;

    @Size(max = 100)
    private String level;

    @Size(max = 100)
    private String category;

    @Min(0)
    @Max(100)
    private int proficiency;

    @Size(max = 100)
    private String icon;
}