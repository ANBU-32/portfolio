package com.portfolio.backend.service;

import com.portfolio.backend.entity.Experience;

import java.util.List;

public interface ExperienceService {

    List<Experience> getAllExperience();

    Experience getExperienceById(String id);

    Experience saveExperience(Experience experience);

    Experience updateExperience(String id, Experience experience);

    void deleteExperience(String id);
}