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

    @NotBlank
    @Size(max = 150)
    private String title;

    @NotBlank
    @Size(max = 2000)
    private String description;

    @Size(max = 2048)
    private String image;

    @Size(max = 2048)
    private String githubUrl;

    @Size(max = 2048)
    private String liveUrl;

    @Size(max = 500)
    private String technologies;

    private boolean featured;
}