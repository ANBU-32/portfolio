package com.portfolio.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
	    "spring.data.mongodb.uri=mongodb://localhost:27017/portfolio-test",
	    "app.jwt.secret=test-only-secret-with-at-least-thirty-two-bytes"
})
@AutoConfigureMockMvc
class PortfolioBackendApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void contentWritesRequireAdminAuthentication() throws Exception {
	    mockMvc.perform(post("/api/projects")
	                    .contentType(MediaType.APPLICATION_JSON)
	                    .content("{\"title\":\"test\",\"description\":\"test\"}"))
	            .andExpect(status().is4xxClientError());
	}

	@Test
	void messagesAreNotPubliclyReadableOrDeletable() throws Exception {
	    mockMvc.perform(get("/api/contact"))
	            .andExpect(status().is4xxClientError());

	    mockMvc.perform(delete("/api/contact/message-id"))
	            .andExpect(status().is4xxClientError());
	}

	@Test
	void loginRejectsEmptyCredentialsBeforeAuthentication() throws Exception {
	    mockMvc.perform(post("/api/auth/login")
	                    .contentType(MediaType.APPLICATION_JSON)
	                    .content("{\"username\":\"\",\"password\":\"\"}"))
	            .andExpect(status().isBadRequest());
	}
}
