package com.portfolio.backend.service.impl;

import com.portfolio.backend.entity.Skill;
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
                .orElse(null);
    }


    @Override
    public Skill saveSkill(Skill skill) {
        return skillRepository.save(skill);
    }


    @Override
    public Skill updateSkill(String id, Skill skill) {

        Skill existing = getSkill(id);

        if (existing == null) {
            return null;
        }

        existing.setName(skill.getName());
        existing.setCategory(skill.getCategory());
        existing.setLevel(skill.getLevel());
        existing.setProficiency(skill.getProficiency());
        existing.setIcon(skill.getIcon());

        return skillRepository.save(existing);
    }


    @Override
    public void deleteSkill(String id) {
        skillRepository.deleteById(id);
    }
}