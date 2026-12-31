package com.portfolio.backend.notification;

import com.portfolio.backend.entity.Contact;
import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class ContactNotificationServiceImplTests {

    @Test
    void skipsNotificationWhenMailHostIsAbsent() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "", "587", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");
        service.notify(contact);

        verifyNoInteractions(mailSender);
    }

    @Test
    void skipsNotificationWhenMailUsernameIsAbsent() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");
        service.notify(contact);

        verifyNoInteractions(mailSender);
    }

    @Test
    void skipsNotificationWhenMailPasswordIsAbsent() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "", "notify@example.com");

        Contact contact = contactWithId("c1");
        service.notify(contact);

        verifyNoInteractions(mailSender);
    }

    @Test
    void skipsNotificationWhenNotificationEmailIsAbsent() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "app-password", "");

        Contact contact = contactWithId("c1");
        service.notify(contact);

        verifyNoInteractions(mailSender);
    }

    @Test
    void skipsNotificationWhenMailPortIsInvalid() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "not-a-port", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");
        service.notify(contact);

        verifyNoInteractions(mailSender);
    }

    @Test
    void skipsNotificationWhenMailSenderIsAbsent() {
        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.empty(), "smtp.gmail.com", "587", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");
        service.notify(contact); // must not throw
    }

    @Test
    void skipsNotificationForNullContact() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "app-password", "notify@example.com");

        service.notify(null);

        verifyNoInteractions(mailSender);
    }

    @Test
    void sendsEmailWithVisitorDetailsWhenFullyConfigured() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");
        contact.setName("Ada");
        contact.setEmail("ada@example.com");
        contact.setSubject("Hello");
        contact.setMessage("A message");
        contact.setCreatedAt(LocalDateTime.of(2026, 1, 2, 3, 4, 5));

        service.notify(contact);

        verify(mailSender, times(1)).send(ArgumentMatchers.any(SimpleMailMessage.class));
    }

    @Test
    void logsSanitizedDiagnosticWithoutSensitiveInfoWhenSendFails() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        RuntimeException root = new RuntimeException("connection refused to smtp.gmail.com");
        doThrow(new MailSendException("Authentication failed for user@example.com", root))
                .when(mailSender)
                .send(ArgumentMatchers.any(SimpleMailMessage.class));

        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");
        contact.setName("Ada");
        contact.setEmail("ada@example.com");
        contact.setSubject("Hello");
        contact.setMessage("Secret message content");
        contact.setCreatedAt(LocalDateTime.of(2026, 1, 2, 3, 4, 5));

        List<String> logs = captureWarnLogs(ContactNotificationServiceImpl.class);

        service.notify(contact);

        verify(mailSender, times(1)).send(ArgumentMatchers.any(SimpleMailMessage.class));

        String joined = String.join(" | ", logs);
        assertThat(joined).contains("c1");
        assertThat(joined).contains("MailSendException");
        assertThat(joined).contains("RuntimeException");
        assertThat(joined).doesNotContain("ada@example.com");
        assertThat(joined).doesNotContain("app-password");
        assertThat(joined).doesNotContain("Secret message content");
        assertThat(joined).doesNotContain("smtp.gmail.com");
    }

    @Test
    void failedSendDoesNotThrowAndSubmissionIsUnaffected() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        doThrow(new MailSendException("Authentication failed", new RuntimeException("root cause")))
                .when(mailSender)
                .send(ArgumentMatchers.any(SimpleMailMessage.class));

        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");

        service.notify(contact); // must not throw

        verify(mailSender, times(1)).send(ArgumentMatchers.any(SimpleMailMessage.class));
    }

    @Test
    void logsRootCauseClassForNestedCauseChain() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        Throwable root = new java.net.ConnectException("connection refused");
        Throwable middle = new IllegalStateException("session failed", root);
        Throwable outer = new MailSendException("send failed", middle);
        doThrow(outer).when(mailSender).send(ArgumentMatchers.any(SimpleMailMessage.class));

        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");

        List<String> logs = captureWarnLogs(ContactNotificationServiceImpl.class);
        service.notify(contact);

        String joined = String.join(" | ", logs);
        assertThat(joined).contains("ConnectException");
        assertThat(joined).doesNotContain("connection refused");
        assertThat(joined).doesNotContain("session failed");
        assertThat(joined).doesNotContain("send failed");
    }

    @Test
    void logsSameClassWhenCauseIsNull() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        Throwable noCause = new MailSendException("no underlying cause");
        doThrow(noCause).when(mailSender).send(ArgumentMatchers.any(SimpleMailMessage.class));

        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");

        List<String> logs = captureWarnLogs(ContactNotificationServiceImpl.class);
        service.notify(contact);

        String joined = String.join(" | ", logs);
        assertThat(joined).contains("MailSendException");
    }

    @Test
    void terminatesAndLogsLastVisitedClassForCircularCauseChain() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        Throwable a = new RuntimeException("first");
        Throwable b = new IllegalStateException("second");
        a.initCause(b);
        b.initCause(a);
        doThrow(a).when(mailSender).send(ArgumentMatchers.any(SimpleMailMessage.class));

        ContactNotificationServiceImpl service = new ContactNotificationServiceImpl(
                Optional.of(mailSender), "smtp.gmail.com", "587", "user@example.com", "app-password", "notify@example.com");

        Contact contact = contactWithId("c1");

        List<String> logs = captureWarnLogs(ContactNotificationServiceImpl.class);
        service.notify(contact);

        String joined = String.join(" | ", logs);
        assertThat(joined).contains("IllegalStateException");
    }

    private static List<String> captureWarnLogs(Class<?> clazz) {
        Logger logger = (Logger) org.slf4j.LoggerFactory.getLogger(clazz);
        List<String> messages = new ArrayList<>();
        ch.qos.logback.core.AppenderBase<ILoggingEvent> appender =
                new ch.qos.logback.core.AppenderBase<ILoggingEvent>() {
                    @Override
                    protected void append(ILoggingEvent event) {
                        messages.add(event.getFormattedMessage());
                    }
                };
        appender.setContext(logger.getLoggerContext());
        appender.start();
        logger.addAppender(appender);
        logger.setLevel(Level.WARN);
        return messages;
    }

    private static Contact contactWithId(String id) {
        Contact contact = new Contact();
        contact.setId(id);
        return contact;
    }
}
