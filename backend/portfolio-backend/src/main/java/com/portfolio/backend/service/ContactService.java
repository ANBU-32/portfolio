package com.portfolio.backend.service;

import com.portfolio.backend.entity.Contact;

import java.util.List;

public interface ContactService {

    List<Contact> getAllMessages();

    Contact saveMessage(Contact contact);

    Contact saveMessage(Contact contact, String clientIp);

    void deleteMessage(String id);
}
