package com.portfolio.backend.notification;

import com.portfolio.backend.event.ContactSavedEvent;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class ContactNotificationListener {

    private final ContactNotificationService notificationService;

    public ContactNotificationListener(ContactNotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handle(ContactSavedEvent event) {
        notificationService.notify(event.contact());
    }
}
