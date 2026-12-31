package com.portfolio.backend;

import com.portfolio.backend.entity.Experience;
import com.portfolio.backend.entity.Contact;
import com.portfolio.backend.entity.Project;
import com.portfolio.backend.entity.Skill;
import com.portfolio.backend.repository.ExperienceRepository;
import com.portfolio.backend.repository.ContactRepository;
import com.portfolio.backend.security.ContactRateLimiter;
import com.portfolio.backend.repository.ProjectRepository;
import com.portfolio.backend.repository.SkillRepository;
import com.portfolio.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "app.jwt.secret=test-secret-that-is-at-least-32-bytes-long"
})
@ActiveProfiles("test")
@AutoConfigureMockMvc
@WithMockUser(username = "admin", roles = "ADMIN")
class PortfolioCrudControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProjectRepository projectRepository;

    @MockitoBean
    private SkillRepository skillRepository;

    @MockitoBean
    private ExperienceRepository experienceRepository;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private ContactRepository contactRepository;

    @Autowired
    private ContactRateLimiter contactRateLimiter;

    @BeforeEach
    void resetRateLimiter() {
        contactRateLimiter.reset();
    }

    @Test
    void missingProjectGetPutAndDeleteReturnNotFound() throws Exception {
        when(projectRepository.findById("missing"))
                .thenReturn(Optional.empty());
        when(projectRepository.existsById("missing"))
                .thenReturn(false);

        mockMvc.perform(get("/api/projects/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Project not found"));

        mockMvc.perform(
                        put("/api/projects/missing")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validProjectJson("Updated"))
                )
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Project not found"));

        mockMvc.perform(delete("/api/projects/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Project not found"));
    }

    @Test
    void missingSkillGetPutAndDeleteReturnNotFound() throws Exception {
        when(skillRepository.findById("missing"))
                .thenReturn(Optional.empty());
        when(skillRepository.existsById("missing"))
                .thenReturn(false);

        mockMvc.perform(get("/api/skills/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Skill not found"));

        mockMvc.perform(
                        put("/api/skills/missing")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validSkillJson(90))
                )
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Skill not found"));

        mockMvc.perform(delete("/api/skills/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Skill not found"));
    }

    @Test
    void missingExperienceGetPutAndDeleteReturnNotFound() throws Exception {
        when(experienceRepository.findById("missing"))
                .thenReturn(Optional.empty());
        when(experienceRepository.existsById("missing"))
                .thenReturn(false);

        mockMvc.perform(get("/api/experience/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message")
                        .value("Experience not found"));

        mockMvc.perform(
                        put("/api/experience/missing")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validExperienceJson())
                )
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message")
                        .value("Experience not found"));

        mockMvc.perform(delete("/api/experience/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message")
                        .value("Experience not found"));
    }

    @Test
    void projectCrudUsesExpectedStatuses() throws Exception {
        Project existing = project("Old");
        existing.setId("project-1");

        when(projectRepository.save(any(Project.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(projectRepository.findById("project-1"))
                .thenReturn(Optional.of(existing));
        when(projectRepository.existsById("project-1"))
                .thenReturn(true);

        mockMvc.perform(
                        post("/api/projects")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validProjectJson("Created"))
                )
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Created"));

        mockMvc.perform(get("/api/projects/project-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Old"));

        mockMvc.perform(
                        put("/api/projects/project-1")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validProjectJson("Updated"))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated"));

        mockMvc.perform(delete("/api/projects/project-1"))
                .andExpect(status().isNoContent());

        verify(projectRepository).deleteById("project-1");
    }

    @Test
    void skillCrudPersistsUpdatedProficiency() throws Exception {
        Skill existing = skill(30);
        existing.setId("skill-1");

        when(skillRepository.save(any(Skill.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(skillRepository.findById("skill-1"))
                .thenReturn(Optional.of(existing));
        when(skillRepository.existsById("skill-1"))
                .thenReturn(true);

        mockMvc.perform(
                        post("/api/skills")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validSkillJson(50))
                )
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.proficiency").value(50));

        mockMvc.perform(get("/api/skills/skill-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.proficiency").value(30));

        mockMvc.perform(
                        put("/api/skills/skill-1")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validSkillJson(90))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.proficiency").value(90));

        mockMvc.perform(delete("/api/skills/skill-1"))
                .andExpect(status().isNoContent());

        verify(skillRepository).deleteById("skill-1");
    }

    @Test
    void experienceCrudUsesExpectedStatuses() throws Exception {
        Experience existing = experience();
        existing.setId("experience-1");

        when(experienceRepository.save(any(Experience.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(experienceRepository.findById("experience-1"))
                .thenReturn(Optional.of(existing));
        when(experienceRepository.existsById("experience-1"))
                .thenReturn(true);

        mockMvc.perform(
                        post("/api/experience")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validExperienceJson())
                )
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.company").value("Example Co"));

        mockMvc.perform(get("/api/experience/experience-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.company").value("Example Co"));

        mockMvc.perform(
                        put("/api/experience/experience-1")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validExperienceJson())
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.company").value("Example Co"));

        mockMvc.perform(delete("/api/experience/experience-1"))
                .andExpect(status().isNoContent());

        verify(experienceRepository).deleteById("experience-1");
    }

    @Test
    void contactSubmissionReadAndDeleteUseExpectedResponses() throws Exception {
        Contact saved = new Contact();
        saved.setId("contact-1");
        saved.setName("Ada");
        saved.setEmail("ada@example.com");
        saved.setSubject("Hello");
        saved.setMessage("A message");
        when(contactRepository.save(any(Contact.class))).thenReturn(saved);
        when(contactRepository.findAll()).thenReturn(List.of(saved));

        mockMvc.perform(
                        post("/api/contact")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validContactJson())
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Ada"));

        mockMvc.perform(get("/api/contact"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").value("ada@example.com"));

        mockMvc.perform(delete("/api/contact/contact-1"))
                .andExpect(status().isOk())
                .andExpect(content().string("Message deleted successfully"));

        verify(contactRepository).deleteById("contact-1");
    }

    @Test
    void projectValidationRejectsMissingAndInvalidFields() throws Exception {
        mockMvc.perform(
                        post("/api/projects")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{}")
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        mockMvc.perform(
                        post("/api/projects")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {"title":" ","description":" "}
                                        """)
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void skillValidationRejectsMissingAndInvalidFields() throws Exception {
        mockMvc.perform(
                        post("/api/skills")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{}")
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        mockMvc.perform(
                        post("/api/skills")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                          "name":" ",
                                          "category":" ",
                                          "level":" ",
                                          "proficiency":101
                                        }
                                        """)
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void experienceValidationRejectsMissingAndInvalidFields()
            throws Exception {
        mockMvc.perform(
                        post("/api/experience")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{}")
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        mockMvc.perform(
                        post("/api/experience")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                          "company":" ",
                                          "role":" ",
                                          "duration":" ",
                                          "description":" ",
                                          "technologies":" "
                                        }
                                        """)
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void experienceValidationAllowsNullLocationAndKeepsLocationLengthLimit()
            throws Exception {
        when(experienceRepository.save(any(Experience.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(
                        post("/api/experience")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validExperienceJson(null))
                )
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.location")
                        .value(org.hamcrest.Matchers.nullValue()));

        mockMvc.perform(
                        post("/api/experience")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validExperienceJson("x".repeat(201)))
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void experienceValidationStillRequiresOtherFieldsWhenLocationIsNull()
            throws Exception {
        mockMvc.perform(
                        post("/api/experience")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                          "company":" ",
                                          "role":"Developer",
                                          "duration":"2025",
                                          "location":null,
                                          "description":"Built services",
                                          "technologies":"Java"
                                        }
                                        """)
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void contactValidationRejectsInvalidEmailAndBlankMessage() throws Exception {
        mockMvc.perform(
                        post("/api/contact")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                          "name":"Ada",
                                          "email":"not-an-email",
                                          "subject":"Hello",
                                          "message":" "
                                        }
                                        """)
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").isString())
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void malformedJsonUsesConsistentErrorShape() throws Exception {
        mockMvc.perform(
                        post("/api/projects")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"title\":" )
                )
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed request"));
    }

    @Test
    void unexpectedProjectErrorDoesNotExposeInternalDetails()
            throws Exception {
        when(projectRepository.findAll())
                .thenThrow(new RuntimeException("internal-secret"));

        mockMvc.perform(get("/api/projects"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message")
                        .value("Internal server error"))
                .andExpect(jsonPath("$.stackTrace").doesNotExist())
                .andExpect(jsonPath("$.exception").doesNotExist());
    }

    private static Project project(String title) {
        Project project = new Project();
        project.setTitle(title);
        project.setDescription("Description");
        project.setCategory("Featured");
        project.setTechnologies("Java");
        project.setFeatured(true);
        return project;
    }

    private static Skill skill(int proficiency) {
        Skill skill = new Skill();
        skill.setName("Java");
        skill.setCategory("Backend");
        skill.setLevel("Advanced");
        skill.setProficiency(proficiency);
        return skill;
    }

    private static Experience experience() {
        Experience experience = new Experience();
        experience.setCompany("Example Co");
        experience.setRole("Developer");
        experience.setDuration("2025");
        experience.setLocation("Remote");
        experience.setDescription("Built services");
        experience.setTechnologies("Java");
        return experience;
    }

    private static String validProjectJson(String title) {
        return """
                {
                  "title":"%s",
                  "description":"Description",
                  "category":"Featured",
                  "technologies":"Java",
                  "featured":true
                }
                """.formatted(title);
    }

    private static String validSkillJson(int proficiency) {
        return """
                {
                  "name":"Java",
                  "category":"Backend",
                  "level":"Advanced",
                  "proficiency":%d
                }
                """.formatted(proficiency);
    }

    private static String validExperienceJson() {
        return validExperienceJson("Remote");
    }

    private static String validExperienceJson(String location) {
        return """
                {
                  "company":"Example Co",
                  "role":"Developer",
                  "duration":"2025",
                  "location":%s,
                  "description":"Built services",
                  "technologies":"Java"
                }
                """.formatted(location == null ? "null" : "\"" + location + "\"");
    }

    private static String validContactJson() {
        return """
                {
                  "name":"Ada",
                  "email":"ada@example.com",
                  "subject":"Hello",
                  "message":"A message"
                }
                """;
    }
}

