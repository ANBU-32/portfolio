package com.portfolio.backend.controller;

import com.portfolio.backend.entity.Experience;
import com.portfolio.backend.service.ExperienceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/experience")
public class ExperienceController {

    private final ExperienceService experienceService;

    public ExperienceController(ExperienceService experienceService) {
        this.experienceService = experienceService;
    }

    @GetMapping
    public List<Experience> getAllExperience() {
        return experienceService.getAllExperience();
    }

    @GetMapping("/{id}")
    public Experience getExperience(@PathVariable String id) {
        Experience experience = experienceService.getExperienceById(id);
        if (experience == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Experience not found.");
        }
        return experience;
    }

    @PostMapping
    public Experience createExperience(@Valid @RequestBody Experience experience) {
        experience.setId(null);
        return experienceService.saveExperience(experience);
    }

    @PutMapping("/{id}")
    public Experience updateExperience(
            @PathVariable String id,
            @Valid @RequestBody Experience experience) {
        Experience updated = experienceService.updateExperience(id, experience);
        if (updated == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Experience not found.");
        }
        return updated;
    }

    @DeleteMapping("/{id}")
    public void deleteExperience(@PathVariable String id) {
        if (experienceService.getExperienceById(id) == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Experience not found.");
        }
        experienceService.deleteExperience(id);
    }
}
