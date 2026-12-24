package com.portfolio.backend.controller;

import com.portfolio.backend.entity.Experience;
import com.portfolio.backend.service.ExperienceService;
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
    public Experience getExperience(@PathVariable String id) {
        return service.getExperienceById(id);
    }

    @PostMapping
    public Experience createExperience(@RequestBody Experience experience) {
        return service.saveExperience(experience);
    }

    @PutMapping("/{id}")
    public Experience updateExperience(
            @PathVariable String id,
            @RequestBody Experience experience) {
        return service.updateExperience(id, experience);
    }

    @DeleteMapping("/{id}")
    public String deleteExperience(@PathVariable String id) {
        service.deleteExperience(id);
        return "Experience deleted successfully";
    }
}
