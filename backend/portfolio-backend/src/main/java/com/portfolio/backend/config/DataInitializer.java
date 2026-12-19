package com.portfolio.backend.config;

import com.portfolio.backend.entity.User;
import com.portfolio.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;


@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;
    private final String adminUsername;
    private final String adminPassword;


    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.username:}") String adminUsername,
            @Value("${app.admin.password:}") String adminPassword) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
    }


    @Override
    public void run(String... args) {
        if (!StringUtils.hasText(adminUsername) && !StringUtils.hasText(adminPassword)) {
            logger.warn("No admin bootstrap credentials configured; skipping admin creation.");
            return;
        }

        if (!StringUtils.hasText(adminUsername)
                || !StringUtils.hasText(adminPassword)
                || adminPassword.length() < 12) {
            throw new IllegalStateException(
                    "Set both ADMIN_USERNAME and ADMIN_PASSWORD; the password must be at least 12 characters.");
        }

        var existingAdmin = userRepository.findByUsername(adminUsername);
        boolean isNewUser = existingAdmin.isEmpty();
        User admin = existingAdmin.orElseGet(User::new);
        if (isNewUser) {
            admin.setUsername(adminUsername);
        }
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole("ADMIN");
        userRepository.save(admin);

        if (isNewUser) {
            logger.info("Configured administrator account created.");
        } else {
            logger.info("Configured administrator credentials refreshed.");
        }
    }
}