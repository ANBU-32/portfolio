package com.portfolio.backend.entity;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Data
@Entity
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(length = 128)
    private String id;

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title is too long")
    @Column(nullable = false, length = 200)
    private String title;

    @Size(max = 100, message = "Category is too long")
    @Column(length = 100)
    private String category;

    @NotBlank(message = "Description is required")
    @Size(max = 5000, message = "Description is too long")
    @Column(nullable = false, length = 5000)
    private String description;

    @Size(max = 2048, message = "Image URL is too long")
    @Column(length = 2048)
    private String image;

    @Size(max = 2048, message = "GitHub URL is too long")
    @Column(name = "github_url", length = 2048)
    private String githubUrl;

    @Size(max = 2048, message = "Live URL is too long")
    @Column(name = "live_url", length = 2048)
    private String liveUrl;

    @Size(max = 500, message = "Technologies is too long")
    @Column(length = 500)
    private String technologies;

    @Column(nullable = false)
    private boolean featured;
}
