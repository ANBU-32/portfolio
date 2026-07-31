package com.portfolio.backend.service;

import com.portfolio.backend.entity.Skill;

import java.util.List;

public interface SkillService {

    List<Skill> getAllSkills();

    Skill getSkill(String id);

    Skill saveSkill(Skill skill);

    Skill updateSkill(String id, Skill skill);

    void deleteSkill(String id);
}
