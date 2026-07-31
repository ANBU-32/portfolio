package com.portfolio.backend.entity;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "skills")
public class Skill {

    @Id
    private String id;

    private String name;

    private String level;

    private String category;

    private int proficiency;

    private String icon;
}