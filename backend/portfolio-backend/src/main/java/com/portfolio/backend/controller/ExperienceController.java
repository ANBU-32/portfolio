package com.portfolio.backend.controller;

import com.portfolio.backend.entity.Experience;
import com.portfolio.backend.service.ExperienceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/experience")
public class ExperienceController {

    private final ExperienceService service;

    public ExperienceController(ExperienceService service) {
        this.service = service;
    }

    @GetMapping
    public List<Experience> getAllExperiences() {
        return service.getAllExperience();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Experience> getExperience(
            @PathVariable String id) {
        return ResponseEntity.ok(service.getExperienceById(id));
    }

    @PostMapping
    public ResponseEntity<Experience> createExperience(
            @Valid @RequestBody Experience experience) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.saveExperience(experience));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Experience> updateExperience(
            @PathVariable String id,
            @Valid @RequestBody Experience experience) {
        return ResponseEntity.ok(
                service.updateExperience(id, experience)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExperience(
            @PathVariable String id) {
        service.deleteExperience(id);
        return ResponseEntity.noContent().build();
    }
}
