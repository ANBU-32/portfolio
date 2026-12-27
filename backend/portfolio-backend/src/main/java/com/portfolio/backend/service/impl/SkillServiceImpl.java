package com.portfolio.backend.service.impl;

import com.portfolio.backend.entity.Skill;
import com.portfolio.backend.exception.ResourceNotFoundException;
import com.portfolio.backend.repository.SkillRepository;
import com.portfolio.backend.service.SkillService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SkillServiceImpl implements SkillService {

    private final SkillRepository skillRepository;

    public SkillServiceImpl(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }


    @Override
    public List<Skill> getAllSkills() {
        return skillRepository.findAll();
    }


    @Override
    public Skill getSkill(String id) {
        return skillRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Skill not found"));
    }


    @Override
    public Skill saveSkill(Skill skill) {
        return skillRepository.save(skill);
    }


    @Override
    public Skill updateSkill(String id, Skill skill) {

        Skill existing = skillRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Skill not found"));

        existing.setName(skill.getName());
        existing.setCategory(skill.getCategory());
        existing.setLevel(skill.getLevel());
        existing.setIcon(skill.getIcon());
        existing.setProficiency(skill.getProficiency());

        return skillRepository.save(existing);
    }


    @Override
    public void deleteSkill(String id) {
        if (!skillRepository.existsById(id)) {
            throw new ResourceNotFoundException("Skill not found");
        }

        skillRepository.deleteById(id);
    }
}