package com.portfolio.backend.controller;

import com.portfolio.backend.dto.LoginRequest;
import com.portfolio.backend.dto.LoginResponse;
import com.portfolio.backend.entity.User;
import com.portfolio.backend.security.JwtService;
import com.portfolio.backend.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final JwtService jwtService;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;


    public AuthController(
            JwtService jwtService,
            UserService userService,
            PasswordEncoder passwordEncoder) {

        this.jwtService = jwtService;
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
    }


    @PostMapping("/login")
    public LoginResponse login(
            @RequestBody LoginRequest request) {


        User user = userService
                .findByUsername(request.getUsername());


        if (user == null) {
            throw new RuntimeException("User not found");
        }


        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new RuntimeException(
                    "Invalid password"
            );
        }


        String token =
                jwtService.generateToken(
                        user.getUsername()
                );


        return new LoginResponse(token);
    }
}
