package com.portfolio.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.backend.entity.Contact;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.ActiveProfiles;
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
import com.portfolio.backend.security.JwtService;

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
		"app.jwt.secret=test-secret-that-is-at-least-32-bytes-long",
		"app.login.max-failed-attempts=2",
		"app.login.window-ms=1000"
})
@ActiveProfiles("test")
@AutoConfigureMockMvc
class PortfolioBackendApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private LoginAttemptLimiter loginAttemptLimiter;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private JwtService jwtService;

	@Autowired
	private ObjectMapper objectMapper;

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
	void healthEndpointIsPublicAndReturnsOnlyOperationalStatus() throws Exception {
		mockMvc.perform(get("/api/health"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("UP"))
			.andExpect(jsonPath("$.JWT_SECRET").doesNotExist())
			.andExpect(jsonPath("$.DATABASE_URL").doesNotExist())
			.andExpect(jsonPath("$.DATABASE_PASSWORD").doesNotExist())
			.andExpect(jsonPath("$.ADMIN_PASSWORD").doesNotExist())
			.andExpect(jsonPath("$.stackTrace").doesNotExist())
			.andExpect(jsonPath("$.exception").doesNotExist());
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
	void rejectsMalformedBearerTokenAtProtectedEndpoint() throws Exception {
		mockMvc.perform(get("/api/contact")
				.header("Authorization", "Bearer malformed-token"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void publicReadAndContactSubmissionRemainAccessibleWithoutToken() throws Exception {
		when(projectRepository.findAll()).thenReturn(List.of());
		when(contactRepository.save(org.mockito.ArgumentMatchers.any(Contact.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));

		mockMvc.perform(get("/api/projects"))
			.andExpect(status().isOk());
		mockMvc.perform(post("/api/contact")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"name":"Ada","email":"ada@example.com","subject":"Hello","message":"Hi"}
						"""))
			.andExpect(status().isOk());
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
	@WithMockUser(username = "user", roles = "USER")
	void nonAdminCannotMutatePortfolioDataOrReadContactMessages()
				throws Exception {
		mockMvc.perform(post("/api/projects")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{}"))
			.andExpect(status().isForbidden());
		mockMvc.perform(put("/api/skills/skill-1")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{}"))
			.andExpect(status().isForbidden());
		mockMvc.perform(post("/api/experience")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{}"))
			.andExpect(status().isForbidden());
		mockMvc.perform(get("/api/contact"))
			.andExpect(status().isForbidden());
		mockMvc.perform(delete("/api/contact/message-1"))
			.andExpect(status().isForbidden());
	}

	@Test
	void validLoginJwtAuthorizesAdminContactRead() throws Exception {
		User admin = new User();
		admin.setUsername("jwt-admin");
		admin.setPassword(passwordEncoder.encode("test-password"));
		admin.setRole("ADMIN");
		when(userRepository.findByUsername("jwt-admin"))
				.thenReturn(Optional.of(admin));
		when(contactRepository.findAll()).thenReturn(List.of());

		MvcResult login = mockMvc.perform(
				post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"username":"jwt-admin","password":"test-password"}
								""")
		).andExpect(status().isOk())
				.andReturn();
		String token = objectMapper.readTree(
				login.getResponse().getContentAsString()
		).path("token").asText();

		mockMvc.perform(get("/api/contact")
				.header("Authorization", "Bearer " + token))
			.andExpect(status().isOk());
	}

	@Test
	void signedJwtUsesDatabaseRoleForAuthorization() throws Exception {
		User member = new User();
		member.setUsername("jwt-member");
		member.setPassword("unused-in-this-test");
		member.setRole("USER");
		when(userRepository.findByUsername("jwt-member"))
				.thenReturn(Optional.of(member));

		String token = jwtService.generateToken("jwt-member");
		mockMvc.perform(get("/api/contact")
				.header("Authorization", "Bearer " + token))
			.andExpect(status().isForbidden());
	}

	@Test
	void corsAllowsConfiguredFrontendAndRequiredHeaders() throws Exception {
		mockMvc.perform(options("/api/projects")
				.header("Origin", "http://localhost:5173")
				.header("Access-Control-Request-Method", "GET")
				.header("Access-Control-Request-Headers", "Authorization,Content-Type"))
			.andExpect(status().isOk())
			.andExpect(header().string(
					"Access-Control-Allow-Origin", "http://localhost:5173"))
			.andExpect(header().string(
					"Access-Control-Allow-Methods",
					org.hamcrest.Matchers.containsString("GET")))
			.andExpect(header().string(
					"Access-Control-Allow-Headers",
					org.hamcrest.Matchers.containsString("Authorization")));
	}

	@Test
	void corsRejectsUnconfiguredFrontendOrigin() throws Exception {
		mockMvc.perform(options("/api/projects")
				.header("Origin", "https://untrusted.example")
				.header("Access-Control-Request-Method", "GET"))
			.andExpect(status().isForbidden())
			.andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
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
