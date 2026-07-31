package com.portfolio.backend.service;

import com.portfolio.backend.entity.Project;

import java.util.List;

public interface ProjectService {

    List<Project> getAllProjects();

    Project getProjectById(String id);

    Project saveProject(Project project);

    Project updateProject(String id, Project project);

    void deleteProject(String id);
}