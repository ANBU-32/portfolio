package com.portfolio.backend.controller;

import com.portfolio.backend.entity.Skill;
import com.portfolio.backend.service.SkillService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillService service;

    public SkillController(SkillService service) {
        this.service = service;
    }

    @GetMapping
    public List<Skill> getAllSkills() {
        return service.getAllSkills();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Skill> getSkill(@PathVariable String id) {
        return ResponseEntity.ok(service.getSkill(id));
    }

    @PostMapping
    public ResponseEntity<Skill> createSkill(
            @Valid @RequestBody Skill skill) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.saveSkill(skill));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Skill> updateSkill(
            @PathVariable String id,
            @Valid @RequestBody Skill skill) {
        return ResponseEntity.ok(service.updateSkill(id, skill));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSkill(@PathVariable String id) {
        service.deleteSkill(id);
        return ResponseEntity.noContent().build();
    }
}