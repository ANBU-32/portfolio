package com.portfolio.backend.event;

import com.portfolio.backend.entity.Contact;

public record ContactSavedEvent(Contact contact) {
}
