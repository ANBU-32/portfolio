package com.portfolio.backend.controller;

import com.portfolio.backend.entity.Contact;
import com.portfolio.backend.dto.ContactRequest;
import com.portfolio.backend.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService service;

    public ContactController(ContactService service) {
        this.service = service;
    }

    @GetMapping
    public List<Contact> getAllMessages() {
        return service.getAllMessages();
    }

    @PostMapping
    public Contact saveMessage(@Valid @RequestBody ContactRequest request) {
        Contact contact = new Contact();
        contact.setName(request.getName().trim());
        contact.setEmail(request.getEmail().trim());
        contact.setSubject(request.getSubject().trim());
        contact.setMessage(request.getMessage().trim());
        return service.saveMessage(contact);
    }

    @DeleteMapping("/{id}")
    public String deleteMessage(@PathVariable String id) {
        service.deleteMessage(id);
        return "Message deleted successfully";
    }
}