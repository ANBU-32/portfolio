package com.portfolio.backend.service.impl;

import com.portfolio.backend.entity.Project;
import com.portfolio.backend.exception.ResourceNotFoundException;
import com.portfolio.backend.repository.ProjectRepository;
import com.portfolio.backend.service.ProjectService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectServiceImpl(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }


    @Override
    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }


    @Override
    public Project getProjectById(String id) {
        return projectRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));
    }


    @Override
    public Project saveProject(Project project) {
        return projectRepository.save(project);
    }


    @Override
    public Project updateProject(String id, Project project) {

        Project existing = projectRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));

        existing.setTitle(project.getTitle());
        existing.setCategory(project.getCategory());
        existing.setDescription(project.getDescription());
        existing.setImage(project.getImage());
        existing.setGithubUrl(project.getGithubUrl());
        existing.setLiveUrl(project.getLiveUrl());
        existing.setTechnologies(project.getTechnologies());
        existing.setFeatured(project.isFeatured());

        return projectRepository.save(existing);
    }


    @Override
    public void deleteProject(String id) {
        if (!projectRepository.existsById(id)) {
            throw new ResourceNotFoundException("Project not found");
        }

        projectRepository.deleteById(id);
    }
}