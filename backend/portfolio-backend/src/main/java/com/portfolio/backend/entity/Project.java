package com.portfolio.backend.entity;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "projects")
public class Project {

    @Id
    private String id;

    private String title;

    private String category;

    private String description;

    private String image;

    private String githubUrl;

    private String liveUrl;

    private String technologies;

    private boolean featured;
}