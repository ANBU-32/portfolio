package com.portfolio.backend.service.impl;

import com.portfolio.backend.entity.Contact;
import com.portfolio.backend.repository.ContactRepository;
import com.portfolio.backend.service.ContactService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ContactServiceImpl implements ContactService {

    private final ContactRepository contactRepository;

    public ContactServiceImpl(ContactRepository contactRepository) {
        this.contactRepository = contactRepository;
    }


    @Override
    public List<Contact> getAllMessages() {
        return contactRepository.findAll();
    }


    @Override
    public Contact saveMessage(Contact contact) {
        return contactRepository.save(contact);
    }


    @Override
    public void deleteMessage(String id) {
        contactRepository.deleteById(id);
    }
}