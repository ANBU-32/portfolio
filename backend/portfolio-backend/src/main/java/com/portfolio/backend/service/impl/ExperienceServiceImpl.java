package com.portfolio.backend.service.impl;

import com.portfolio.backend.entity.Experience;
import com.portfolio.backend.repository.ExperienceRepository;
import com.portfolio.backend.service.ExperienceService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExperienceServiceImpl implements ExperienceService {

    private final ExperienceRepository experienceRepository;

    public ExperienceServiceImpl(ExperienceRepository experienceRepository) {
        this.experienceRepository = experienceRepository;
    }


    @Override
    public List<Experience> getAllExperience() {
        return experienceRepository.findAll();
    }


    @Override
    public Experience getExperienceById(String id) {
        return experienceRepository.findById(id)
                .orElse(null);
    }


    @Override
    public Experience saveExperience(Experience experience) {
        return experienceRepository.save(experience);
    }


    @Override
    public Experience updateExperience(String id, Experience experience) {

        Experience existing = getExperienceById(id);

        if (existing == null) {
            return null;
        }

        existing.setCompany(experience.getCompany());
        existing.setRole(experience.getRole());
        existing.setDuration(experience.getDuration());
        existing.setLocation(experience.getLocation());
        existing.setDescription(experience.getDescription());
        existing.setTechnologies(experience.getTechnologies());

        return experienceRepository.save(existing);
    }


    @Override
    public void deleteExperience(String id) {
        experienceRepository.deleteById(id);
    }
}
