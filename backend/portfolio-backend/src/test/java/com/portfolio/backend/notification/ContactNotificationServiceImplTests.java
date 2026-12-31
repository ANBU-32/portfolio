package com.portfolio.backend.notification;

import com.portfolio.backend.entity.Contact;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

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

    private static Contact contactWithId(String id) {
        Contact contact = new Contact();
        contact.setId(id);
        return contact;
    }
}
