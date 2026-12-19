package com.portfolio.backend.controller;

import com.portfolio.backend.entity.Skill;
import com.portfolio.backend.service.SkillService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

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
    public Skill getSkill(@PathVariable String id) {
        Skill skill = service.getSkill(id);
        if (skill == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Skill not found.");
        }
        return skill;
    }

    @PostMapping
    public Skill createSkill(@Valid @RequestBody Skill skill) {
        skill.setId(null);
        return service.saveSkill(skill);
    }

    @PutMapping("/{id}")
    public Skill updateSkill(@PathVariable String id,
                             @Valid @RequestBody Skill skill) {
        Skill updated = service.updateSkill(id, skill);
        if (updated == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Skill not found.");
        }
        return updated;
    }

    @DeleteMapping("/{id}")
    public String deleteSkill(@PathVariable String id) {
        service.deleteSkill(id);
        return "Skill deleted successfully";
    }
}