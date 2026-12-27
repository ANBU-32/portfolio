package com.portfolio.backend.entity;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "projects")
public class Project {

    @Id
    private String id;

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title is too long")
    private String title;

    @Size(max = 100, message = "Category is too long")
    private String category;

    @NotBlank(message = "Description is required")
    @Size(max = 5000, message = "Description is too long")
    private String description;

    @Size(max = 2048, message = "Image URL is too long")
    private String image;

    @Size(max = 2048, message = "GitHub URL is too long")
    private String githubUrl;

    @Size(max = 2048, message = "Live URL is too long")
    private String liveUrl;

    @Size(max = 500, message = "Technologies is too long")
    private String technologies;

    private boolean featured;
}