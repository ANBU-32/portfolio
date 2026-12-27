package com.portfolio.backend.controller;

import com.portfolio.backend.dto.LoginRequest;
import com.portfolio.backend.dto.LoginResponse;
import com.portfolio.backend.entity.User;
import com.portfolio.backend.security.JwtService;
import com.portfolio.backend.security.LoginAttemptLimiter;
import com.portfolio.backend.service.UserService;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JwtService jwtService;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final LoginAttemptLimiter loginAttemptLimiter;


    public AuthController(
            JwtService jwtService,
            UserService userService,
            PasswordEncoder passwordEncoder,
            LoginAttemptLimiter loginAttemptLimiter) {

        this.jwtService = jwtService;
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.loginAttemptLimiter = loginAttemptLimiter;
    }


    @PostMapping("/login")
    public LoginResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest) {

        String clientKey = servletRequest.getRemoteAddr();

        if (loginAttemptLimiter.isBlocked(clientKey)) {
            throw tooManyAttempts();
        }


        User user = userService
                .findByUsername(request.getUsername());


        if (user == null) {
            if (!loginAttemptLimiter.tryRecordFailure(clientKey)) {
                throw tooManyAttempts();
            }
            throw invalidCredentials();
        }


        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            if (!loginAttemptLimiter.tryRecordFailure(clientKey)) {
                throw tooManyAttempts();
            }
            throw invalidCredentials();
        }

        loginAttemptLimiter.reset(clientKey);


        String token =
                jwtService.generateToken(
                        user.getUsername()
                );


        return new LoginResponse(token);
    }

    private ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid username or password"
        );
    }

    private ResponseStatusException tooManyAttempts() {
        return new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                "Too many login attempts. Try again later."
        );
    }
}
