package com.portfolio.backend.repository;

import com.portfolio.backend.entity.Contact;
import com.portfolio.backend.entity.Experience;
import com.portfolio.backend.entity.Project;
import com.portfolio.backend.entity.Skill;
import com.portfolio.backend.entity.User;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class JpaRepositoryTests {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private ExperienceRepository experienceRepository;

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private Flyway flyway;

    @Test
    void flywayV1AndV2AreAppliedInTheH2TestProfile() {
        assertThat(flyway.info().applied())
                .filteredOn(migration -> migration.getVersion() != null)
                .extracting(migration -> migration.getVersion().getVersion())
                .contains("1", "2");
    }

    @Test
    void userRepositoryPersistsFindsUpdatesAndDeletesUser() {
        String suffix = UUID.randomUUID().toString();
        User user = new User(null, "repository-user-" + suffix, "hashed-password", "USER");

        User saved = userRepository.saveAndFlush(user);

        assertThat(saved.getId()).isNotBlank();
        assertThat(userRepository.findByUsername(user.getUsername())).contains(saved);
        assertThat(userRepository.findByUsername("missing-" + suffix)).isEmpty();

        saved.setRole("ADMIN");
        userRepository.saveAndFlush(saved);
        assertThat(userRepository.findById(saved.getId()))
                .get().extracting(User::getRole).isEqualTo("ADMIN");

        userRepository.deleteById(saved.getId());
        assertThat(userRepository.existsById(saved.getId())).isFalse();
    }

    @Test
    void projectRepositoryPersistsFindsUpdatesAndDeletesProject() {
        Project project = new Project();
        project.setTitle("repository-project-" + UUID.randomUUID());
        project.setDescription("Repository test project");

        Project saved = projectRepository.saveAndFlush(project);

        assertThat(saved.getId()).isNotBlank();
        assertThat(projectRepository.findById(saved.getId())).contains(saved);
        assertThat(projectRepository.findById("missing-" + UUID.randomUUID())).isEmpty();

        saved.setFeatured(true);
        projectRepository.saveAndFlush(saved);
        assertThat(projectRepository.findById(saved.getId()))
                .get().extracting(Project::isFeatured).isEqualTo(true);

        projectRepository.deleteById(saved.getId());
        assertThat(projectRepository.existsById(saved.getId())).isFalse();
    }

    @Test
    void skillRepositoryPersistsFindsUpdatesAndDeletesSkill() {
        Skill skill = new Skill();
        skill.setName("repository-skill-" + UUID.randomUUID());
        skill.setLevel("Intermediate");
        skill.setCategory("Testing");
        skill.setProficiency(60);

        Skill saved = skillRepository.saveAndFlush(skill);

        assertThat(saved.getId()).isNotBlank();
        assertThat(skillRepository.findById(saved.getId())).contains(saved);
        assertThat(skillRepository.findById("missing-" + UUID.randomUUID())).isEmpty();

        saved.setProficiency(75);
        skillRepository.saveAndFlush(saved);
        assertThat(skillRepository.findById(saved.getId()))
                .get().extracting(Skill::getProficiency).isEqualTo(75);

        skillRepository.deleteById(saved.getId());
        assertThat(skillRepository.existsById(saved.getId())).isFalse();
    }

    @Test
    void experienceRepositoryPersistsFindsUpdatesAndDeletesExperience() {
        Experience experience = new Experience();
        experience.setCompany("repository-company-" + UUID.randomUUID());
        experience.setRole("Engineer");
        experience.setDuration("2026");
        experience.setLocation("Remote");
        experience.setDescription("Repository test record");
        experience.setTechnologies("Java");

        Experience saved = experienceRepository.saveAndFlush(experience);

        assertThat(saved.getId()).isNotBlank();
        assertThat(experienceRepository.findById(saved.getId())).contains(saved);
        assertThat(experienceRepository.findById("missing-" + UUID.randomUUID())).isEmpty();

        saved.setRole("Senior Engineer");
        experienceRepository.saveAndFlush(saved);
        assertThat(experienceRepository.findById(saved.getId()))
                .get().extracting(Experience::getRole).isEqualTo("Senior Engineer");

        experienceRepository.deleteById(saved.getId());
        assertThat(experienceRepository.existsById(saved.getId())).isFalse();
    }

    @Test
    void experienceRepositoryReadsExperienceWithNullLocation() {
        Experience experience = new Experience();
        experience.setCompany("repository-company-" + UUID.randomUUID());
        experience.setRole("Engineer");
        experience.setDuration("2026");
        experience.setLocation(null);
        experience.setDescription("Repository test record");
        experience.setTechnologies("Java");

        Experience saved = experienceRepository.saveAndFlush(experience);

        assertThat(experienceRepository.findById(saved.getId()))
                .get().extracting(Experience::getLocation).isNull();
    }

    @Test
    void contactRepositoryPersistsFindsUpdatesAndDeletesContact() {
        Contact contact = new Contact();
        contact.setName("repository-contact-" + UUID.randomUUID());
        contact.setEmail("repository-" + UUID.randomUUID() + "@example.test");
        contact.setSubject("Repository test");
        contact.setMessage("Repository test message");

        Contact saved = contactRepository.saveAndFlush(contact);

        assertThat(saved.getId()).isNotBlank();
        assertThat(saved.getCreatedAt()).isNotNull();
        assertThat(contactRepository.findById(saved.getId())).contains(saved);
        assertThat(contactRepository.findById("missing-" + UUID.randomUUID())).isEmpty();

        saved.setSubject("Updated repository test");
        contactRepository.saveAndFlush(saved);
        assertThat(contactRepository.findById(saved.getId()))
                .get().extracting(Contact::getSubject).isEqualTo("Updated repository test");

        contactRepository.deleteById(saved.getId());
        assertThat(contactRepository.existsById(saved.getId())).isFalse();
    }
}
