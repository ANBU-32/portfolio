package com.portfolio.backend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "experience")
public class Experience {

    @Id
    private String id;

    @NotBlank(message = "Company is required")
    @Size(max = 200, message = "Company is too long")
    private String company;

    @NotBlank(message = "Role is required")
    @Size(max = 200, message = "Role is too long")
    private String role;

    @NotBlank(message = "Duration is required")
    @Size(max = 100, message = "Duration is too long")
    private String duration;

    @NotBlank(message = "Location is required")
    @Size(max = 200, message = "Location is too long")
    private String location;

    @NotBlank(message = "Description is required")
    @Size(max = 5000, message = "Description is too long")
    private String description;

    @NotBlank(message = "Technologies is required")
    @Size(max = 500, message = "Technologies is too long")
    private String technologies;
}