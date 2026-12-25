package com.portfolio.backend.config;

import com.portfolio.backend.entity.User;
import com.portfolio.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class DataInitializerTests {

    @Test
    void doesNotOverwriteExistingAdministratorByDefault() {
        UserRepository repository = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        User existing = new User();
        existing.setUsername("admin");

        when(repository.findByUsername("admin"))
                .thenReturn(Optional.of(existing));

        DataInitializer initializer = new DataInitializer(
                repository,
                encoder,
                "admin",
                "strong-password-123",
                false
        );

        initializer.run();

        verify(encoder, never()).encode(anyString());
        verify(repository, never()).save(existing);
        assertThat(existing.getPassword()).isNull();
    }

    @Test
    void resetsExistingAdministratorOnlyWhenExplicitlyEnabled() {
        UserRepository repository = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        User existing = new User();
        existing.setUsername("admin");

        when(repository.findByUsername("admin"))
                .thenReturn(Optional.of(existing));
        when(encoder.encode("strong-password-123"))
                .thenReturn("encoded-password");

        DataInitializer initializer = new DataInitializer(
                repository,
                encoder,
                "admin",
                "strong-password-123",
                true
        );

        initializer.run();

        verify(repository).save(existing);
        assertThat(existing.getPassword()).isEqualTo("encoded-password");
    }
}
