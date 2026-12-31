package com.portfolio.backend.service.impl;

import com.portfolio.backend.entity.Contact;
import com.portfolio.backend.event.ContactSavedEvent;
import com.portfolio.backend.repository.ContactRepository;
import com.portfolio.backend.security.TurnstileVerificationService;
import com.portfolio.backend.service.ContactService;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ContactServiceImpl implements ContactService {

    private final ContactRepository contactRepository;
    private final TurnstileVerificationService turnstileVerificationService;
    private final ApplicationEventPublisher eventPublisher;

    public ContactServiceImpl(ContactRepository contactRepository,
                             TurnstileVerificationService turnstileVerificationService,
                             ApplicationEventPublisher eventPublisher) {
        this.contactRepository = contactRepository;
        this.turnstileVerificationService = turnstileVerificationService;
        this.eventPublisher = eventPublisher;
    }

    @Override
    public List<Contact> getAllMessages() {
        return contactRepository.findAll();
    }

    @Override
    public Contact saveMessage(Contact contact) {
        return saveMessage(contact, null);
    }

    @Override
    @Transactional
    public Contact saveMessage(Contact contact, String clientIp) {
        if (contact == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid contact submission");
        }
        if (contact.getHoneypot() != null && !contact.getHoneypot().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Spam detected");
        }

        String name = normalize(contact.getName());
        String email = normalize(contact.getEmail());
        String subject = normalize(contact.getSubject());
        String message = normalize(contact.getMessage());

        if (name.isBlank() || email.isBlank() || subject.isBlank() || message.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All fields are required");
        }
        if (name.length() > 100 || email.length() > 254 || subject.length() > 200 || message.length() > 5000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Input is too long");
        }
        if (countLinks(subject + " " + message) > 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Too many links");
        }
        if (message.replaceAll("\\s+", "").matches("(.)\\1{29,}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Repeated spam detected");
        }

        contact.setName(name);
        contact.setEmail(email);
        contact.setSubject(subject);
        contact.setMessage(message);

        if (!turnstileVerificationService.verify(contact.getTurnstileToken(), clientIp)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Captcha verification failed");
        }

        Contact saved = contactRepository.save(contact);
        eventPublisher.publishEvent(new ContactSavedEvent(saved));
        return saved;
    }

    @Override
    public void deleteMessage(String id) {
        contactRepository.deleteById(id);
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().replaceAll("\\s+", " ");
    }

    private int countLinks(String value) {
        Matcher matcher = Pattern.compile("(?i)(https?://|www\\.)").matcher(value);
        int count = 0;
        while (matcher.find()) {
            count++;
        }
        return count;
    }
}
