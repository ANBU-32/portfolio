package com.portfolio.backend.notification;

import com.portfolio.backend.entity.Contact;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.IdentityHashMap;
import java.util.Optional;

@Service
public class ContactNotificationServiceImpl implements ContactNotificationService {

    private static final Logger log = LoggerFactory.getLogger(ContactNotificationServiceImpl.class);

    private final Optional<JavaMailSender> mailSender;
    private final String notificationEmail;
    private final boolean enabled;

    public ContactNotificationServiceImpl(Optional<JavaMailSender> mailSender,
                                          @Value("${MAIL_HOST:}") String mailHost,
                                          @Value("${MAIL_PORT:587}") String mailPort,
                                          @Value("${MAIL_USERNAME:}") String mailUsername,
                                          @Value("${MAIL_PASSWORD:}") String mailPassword,
                                          @Value("${CONTACT_NOTIFICATION_EMAIL:}") String notificationEmail) {
        String host = mailHost == null ? "" : mailHost.trim();
        String port = mailPort == null ? "" : mailPort.trim();
        String username = mailUsername == null ? "" : mailUsername.trim();
        String password = mailPassword == null ? "" : mailPassword.trim();
        String email = notificationEmail == null ? "" : notificationEmail.trim();
        this.mailSender = mailSender;
        this.notificationEmail = email;
        this.enabled = mailSender.isPresent()
                && !host.isBlank()
                && isValidPort(port)
                && !username.isBlank()
                && !password.isBlank()
                && !email.isBlank();
    }

    private static boolean isValidPort(String value) {
        try {
            int port = Integer.parseInt(value);
            return port > 0 && port <= 65535;
        } catch (NumberFormatException ex) {
            return false;
        }
    }

    @Override
    public void notify(Contact contact) {
        if (!enabled || contact == null) {
            log.info("Contact notification skipped: mail configuration unavailable");
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(notificationEmail);
            message.setSubject("New portfolio contact: " + safe(contact.getSubject()));
            message.setText(buildBody(contact));
            mailSender.get().send(message);
        } catch (Exception ex) {
            String exceptionClass = ex.getClass().getName();
            Throwable rootCause = rootCause(ex);
            String rootCauseClass = rootCause.getClass().getName();
            log.warn("Contact notification failed for contact {}: {} (root cause: {})", contact.getId(), exceptionClass,
                    rootCauseClass);
        }
    }

    private static Throwable rootCause(Throwable throwable) {
        Throwable cause = throwable;
        java.util.Set<Throwable> visited = java.util.Collections.newSetFromMap(new IdentityHashMap<>());
        visited.add(cause);
        while (cause.getCause() != null) {
            Throwable next = cause.getCause();
            if (!visited.add(next)) {
                return cause;
            }
            cause = next;
        }
        return cause;
    }

    private String buildBody(Contact contact) {
        return "Name: " + safe(contact.getName()) + "\n"
                + "Email: " + safe(contact.getEmail()) + "\n"
                + "Subject: " + safe(contact.getSubject()) + "\n"
                + "Submitted: " + contact.getCreatedAt() + "\n\n"
                + "Message:\n" + (contact.getMessage() == null ? "" : contact.getMessage());
    }

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }
}
