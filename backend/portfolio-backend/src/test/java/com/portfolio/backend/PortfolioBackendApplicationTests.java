package com.portfolio.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import com.portfolio.backend.repository.ContactRepository;
import com.portfolio.backend.repository.ExperienceRepository;
import com.portfolio.backend.repository.ProjectRepository;
import com.portfolio.backend.repository.SkillRepository;
import com.portfolio.backend.repository.UserRepository;

import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
		"app.jwt.secret=test-secret-that-is-at-least-32-bytes-long",
		"spring.autoconfigure.exclude="
				+ "org.springframework.boot.autoconfigure.mongo.MongoAutoConfiguration,"
				+ "org.springframework.boot.autoconfigure.data.mongo.MongoDataAutoConfiguration,"
				+ "org.springframework.boot.autoconfigure.data.mongo.MongoRepositoriesAutoConfiguration"
})
@AutoConfigureMockMvc
class PortfolioBackendApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private UserRepository userRepository;

	@MockitoBean
	private ContactRepository contactRepository;

	@MockitoBean
	private ProjectRepository projectRepository;

	@MockitoBean
	private SkillRepository skillRepository;

	@MockitoBean
	private ExperienceRepository experienceRepository;

	@Test
	void contextLoads() {
	}

	@Test
	void rejectsUnauthenticatedProjectMutation() throws Exception {
		mockMvc.perform(
				post("/api/projects")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{}")
		).andExpect(status().isForbidden());
	}

	@Test
	void rejectsUnauthenticatedContactRead() throws Exception {
		mockMvc.perform(get("/api/contact"))
				.andExpect(status().isForbidden());
	}

	@Test
	void rejectsUnauthenticatedSkillMutation() throws Exception {
		mockMvc.perform(
				post("/api/skills")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{}")
		).andExpect(status().isForbidden());
	}

	@Test
	void rejectsInvalidLoginCredentials() throws Exception {
		when(userRepository.findByUsername("unknown"))
				.thenReturn(Optional.empty());

		mockMvc.perform(
				post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"username":"unknown","password":"bad-password"}
								""")
		).andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.message")
						.value("Invalid username or password"));
	}

	@Test
	void rejectsInvalidLoginPayload() throws Exception {
		mockMvc.perform(
				post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{}")
		).andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").exists());
	}

	@Test
	void rejectsInvalidContactPayload() throws Exception {
		mockMvc.perform(
				post("/api/contact")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{}")
		).andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").exists());
	}

}
