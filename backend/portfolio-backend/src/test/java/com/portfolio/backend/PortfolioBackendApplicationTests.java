package com.portfolio.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;

import com.portfolio.backend.repository.ContactRepository;
import com.portfolio.backend.repository.ExperienceRepository;
import com.portfolio.backend.repository.ProjectRepository;
import com.portfolio.backend.repository.SkillRepository;
import com.portfolio.backend.repository.UserRepository;
import com.portfolio.backend.entity.User;
import com.portfolio.backend.security.LoginAttemptLimiter;

import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
		"app.jwt.secret=test-secret-that-is-at-least-32-bytes-long",
		"app.login.max-failed-attempts=2",
		"app.login.window-ms=1000",
		"spring.autoconfigure.exclude="
				+ "org.springframework.boot.autoconfigure.mongo.MongoAutoConfiguration,"
				+ "org.springframework.boot.autoconfigure.data.mongo.MongoDataAutoConfiguration,"
				+ "org.springframework.boot.autoconfigure.data.mongo.MongoRepositoriesAutoConfiguration"
})
@AutoConfigureMockMvc
class PortfolioBackendApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private LoginAttemptLimiter loginAttemptLimiter;

	@Autowired
	private PasswordEncoder passwordEncoder;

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

	@BeforeEach
	void clearLoginAttempts() {
		loginAttemptLimiter.clear();
	}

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
	@WithMockUser(username = "user", roles = "USER")
	void rejectsAuthenticatedNonAdminProjectMutation() throws Exception {
		mockMvc.perform(
				post("/api/projects")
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

	@Test
	void returnsTooManyRequestsAfterRepeatedFailedLogins() throws Exception {
		when(userRepository.findByUsername("blocked"))
				.thenReturn(Optional.empty());

		for (int attempt = 0; attempt < 2; attempt++) {
			mockMvc.perform(
					post("/api/auth/login")
							.with(request -> {
								request.setRemoteAddr("192.0.2.10");
								return request;
							})
							.contentType(MediaType.APPLICATION_JSON)
							.content("""
									{"username":"blocked","password":"bad-password"}
									""")
			).andExpect(status().isUnauthorized());
		}

		mockMvc.perform(
				post("/api/auth/login")
						.with(request -> {
							request.setRemoteAddr("192.0.2.10");
							return request;
						})
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"username":"blocked","password":"bad-password"}
								""")
		).andExpect(status().isTooManyRequests())
				.andExpect(jsonPath("$.message")
						.value("Too many login attempts. Try again later."));
	}

	@Test
	void allowsLoginAgainAfterTemporaryLimitExpires() throws Exception {
		when(userRepository.findByUsername("blocked"))
				.thenReturn(Optional.empty());

		for (int attempt = 0; attempt < 2; attempt++) {
			mockMvc.perform(
					post("/api/auth/login")
							.with(request -> {
								request.setRemoteAddr("192.0.2.20");
								return request;
							})
							.contentType(MediaType.APPLICATION_JSON)
							.content("""
									{"username":"blocked","password":"bad-password"}
									""")
			).andExpect(status().isUnauthorized());
		}

		Thread.sleep(1100);

		mockMvc.perform(
				post("/api/auth/login")
						.with(request -> {
							request.setRemoteAddr("192.0.2.20");
							return request;
						})
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"username":"blocked","password":"bad-password"}
								""")
		).andExpect(status().isUnauthorized());
	}

	@Test
	void successfulLoginResetsFailedAttempts() throws Exception {
		User user = new User();
		user.setUsername("reset");
		user.setPassword(passwordEncoder.encode("good-password"));
		user.setRole("ADMIN");

		when(userRepository.findByUsername("reset"))
				.thenReturn(Optional.of(user));

		mockMvc.perform(
				post("/api/auth/login")
						.with(request -> {
							request.setRemoteAddr("192.0.2.30");
							return request;
						})
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"username":"reset","password":"bad-password"}
								""")
		).andExpect(status().isUnauthorized());

		mockMvc.perform(
				post("/api/auth/login")
						.with(request -> {
							request.setRemoteAddr("192.0.2.30");
							return request;
						})
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"username":"reset","password":"good-password"}
								""")
		).andExpect(status().isOk())
				.andExpect(jsonPath("$.token").exists());

		for (int attempt = 0; attempt < 2; attempt++) {
			mockMvc.perform(
					post("/api/auth/login")
							.with(request -> {
								request.setRemoteAddr("192.0.2.30");
								return request;
							})
							.contentType(MediaType.APPLICATION_JSON)
							.content("""
									{"username":"reset","password":"bad-password"}
									""")
			).andExpect(status().isUnauthorized());
		}

		mockMvc.perform(
				post("/api/auth/login")
						.with(request -> {
							request.setRemoteAddr("192.0.2.30");
							return request;
						})
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"username":"reset","password":"bad-password"}
								""")
		).andExpect(status().isTooManyRequests());
	}

}
