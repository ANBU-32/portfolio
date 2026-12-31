package com.portfolio.backend;

import com.portfolio.backend.entity.Contact;
import com.portfolio.backend.repository.ContactRepository;
import com.portfolio.backend.security.ContactRateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "app.jwt.secret=test-secret-that-is-at-least-32-bytes-long",
        "MAIL_HOST=smtp.gmail.com",
        "MAIL_PORT=587",
        "MAIL_USERNAME=portfolio@example.com",
        "MAIL_PASSWORD=app-password-123",
        "CONTACT_NOTIFICATION_EMAIL=portfolio-notifications@example.com"
})
@ActiveProfiles("test")
@AutoConfigureMockMvc
class ContactNotificationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ContactRateLimiter contactRateLimiter;

    @MockitoBean
    private ContactRepository contactRepository;

    @MockitoBean
    private JavaMailSender mailSender;

    private final List<SimpleMailMessage> sentMessages = new ArrayList<>();
    private final AtomicInteger sendCount = new AtomicInteger();

    @BeforeEach
    void reset() {
        contactRateLimiter.reset();
        sentMessages.clear();
        sendCount.set(0);
        doAnswer(invocation -> {
            sendCount.incrementAndGet();
            sentMessages.add(invocation.getArgument(0));
            return null;
        }).when(mailSender).send(any(SimpleMailMessage.class));
        when(contactRepository.save(any(Contact.class)))
                .thenAnswer(invocation -> {
                    Contact contact = invocation.getArgument(0);
                    if (contact.getId() == null) {
                        contact.setId("contact-" + System.nanoTime());
                    }
                    return contact;
                });
    }

    @Test
    void successfulSubmissionSavesAndSendsOneNotification() throws Exception {
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validContactJson()))
                .andExpect(status().isOk());

        awaitNotification();
        verify(mailSender, times(1)).send(any(SimpleMailMessage.class));
    }

    @Test
    void emailDeliveryFailureDoesNotFailSubmission() throws Exception {
        doAnswer(invocation -> {
            sendCount.incrementAndGet();
            throw new RuntimeException("Gmail unavailable");
        }).when(mailSender).send(any(SimpleMailMessage.class));

        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validContactJson()))
                .andExpect(status().isOk());

        awaitNotification();
        verify(mailSender, times(1)).send(any(SimpleMailMessage.class));
    }

    @Test
    void notificationContainsVisitorDetailsAndTimestamp() throws Exception {
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validContactJson()))
                .andExpect(status().isOk());

        SimpleMailMessage message = awaitNotificationMessage();

        assertThat(message.getTo()[0]).isEqualTo("portfolio-notifications@example.com");
        assertThat(message.getSubject()).contains("New portfolio contact");
        String text = message.getText();
        assertThat(text).contains("Name: Ada");
        assertThat(text).contains("Email: ada@example.com");
        assertThat(text).contains("Subject: Hello");
        assertThat(text).contains("Message:");
        assertThat(text).contains("A message");
        assertThat(text).contains("Submitted:");
    }

    @Test
    void noDuplicateNotificationForSingleSubmission() throws Exception {
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validContactJson()))
                .andExpect(status().isOk());

        awaitNotification();
        verify(mailSender, times(1)).send(any(SimpleMailMessage.class));
        assertThat(sentMessages).hasSize(1);
    }

    private void awaitNotification() throws InterruptedException {
        long deadline = System.currentTimeMillis() + 3000;
        while (System.currentTimeMillis() < deadline) {
            if (sendCount.get() >= 1) {
                return;
            }
            Thread.sleep(50);
        }
        throw new AssertionError("Expected contact notification was not sent");
    }

    private SimpleMailMessage awaitNotificationMessage() throws InterruptedException {
        awaitNotification();
        assertThat(sentMessages).isNotEmpty();
        return sentMessages.get(0);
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
