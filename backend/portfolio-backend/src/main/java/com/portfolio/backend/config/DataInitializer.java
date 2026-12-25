package com.portfolio.backend.config;

import com.portfolio.backend.entity.User;
import com.portfolio.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;


@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger LOGGER =
            LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final String username;

    private final String password;

    private final boolean passwordReset;


    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.username:}") String username,
            @Value("${app.admin.password:}") String password,
            @Value("${app.admin.password-reset:false}") boolean passwordReset) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.username = username;
        this.password = password;
        this.passwordReset = passwordReset;
    }


    @Override
    public void run(String... args) {

        boolean usernameConfigured = !username.isBlank();
        boolean passwordConfigured = !password.isBlank();

        if (!usernameConfigured && !passwordConfigured) {
            return;
        }

        if (!usernameConfigured || !passwordConfigured) {
            throw new IllegalStateException(
                    "ADMIN_USERNAME and ADMIN_PASSWORD must be configured together"
            );
        }

        if (password.length() < 12) {
            throw new IllegalStateException(
                    "ADMIN_PASSWORD must be at least 12 characters"
            );
        }

        var existingAdmin = userRepository.findByUsername(username);

        if (existingAdmin.isEmpty()) {
            User admin = new User();

            admin.setUsername(username);

            admin.setPassword(passwordEncoder.encode(password));

            admin.setRole("ADMIN");

            userRepository.save(admin);

            LOGGER.info("Bootstrap administrator created");
            return;
        }

        if (passwordReset) {
            User admin = existingAdmin.get();
            admin.setPassword(passwordEncoder.encode(password));
            userRepository.save(admin);
            LOGGER.info("Bootstrap administrator password reset");
        }
    }
}