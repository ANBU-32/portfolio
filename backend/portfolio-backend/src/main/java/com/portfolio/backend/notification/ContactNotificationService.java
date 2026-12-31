package com.portfolio.backend.notification;

import com.portfolio.backend.entity.Contact;

public interface ContactNotificationService {
    void notify(Contact contact);
}
