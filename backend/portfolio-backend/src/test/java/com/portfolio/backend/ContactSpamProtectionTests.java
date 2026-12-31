package com.portfolio.backend;

import com.portfolio.backend.security.ContactRateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "app.jwt.secret=test-secret-that-is-at-least-32-bytes-long"
})
@ActiveProfiles("test")
@AutoConfigureMockMvc
class ContactSpamProtectionTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ContactRateLimiter contactRateLimiter;

    @MockitoBean
    private com.portfolio.backend.repository.ContactRepository contactRepository;

    @BeforeEach
    void reset() {
        contactRateLimiter.reset();
        org.mockito.Mockito.when(contactRepository.save(org.mockito.ArgumentMatchers.any()))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void honeypotRejectsSubmission() throws Exception {
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ada","email":"ada@example.com","subject":"Hello","message":"A message","honeypot":"spam"}
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rateLimitReturns429() throws Exception {
        String body = "{\"name\":\"Ada\",\"email\":\"ada@example.com\",\"subject\":\"Hello\",\"message\":\"A message\"}";
        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/api/contact")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isOk());
        }
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void spoofedForwardedIpDoesNotResetLimit() throws Exception {
        String body = "{\"name\":\"Ada\",\"email\":\"ada@example.com\",\"subject\":\"Hello\",\"message\":\"A message\"}";
        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/api/contact")
                            .header("X-Forwarded-For", "9.9.9.9, 10.0.0.1")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isOk());
        }
        mockMvc.perform(post("/api/contact")
                        .header("X-Forwarded-For", "8.8.8.8, 10.0.0.1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void invalidEmailRejected() throws Exception {
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ada","email":"not-an-email","subject":"Hello","message":"A message"}
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void legitimateMessageWithMultipleLinksAccepted() throws Exception {
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ada","email":"ada@example.com","subject":"Hello","message":"See https://a.com https://b.com https://c.com https://d.com"}
                                """))
                .andExpect(status().isOk());
    }
}
