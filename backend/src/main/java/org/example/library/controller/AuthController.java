package org.example.library.controller;

import jakarta.validation.Valid;
import org.example.library.domain.AppUser;
import org.example.library.domain.Role;
import org.example.library.dto.AuthResponse;
import org.example.library.dto.LoginRequest;
import org.example.library.dto.RegisterRequest;
import org.example.library.dto.UserResponse;
import org.example.library.service.JwtService;
import org.example.library.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthController(UserService userService, JwtService jwtService, AuthenticationManager authenticationManager) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@RequestBody @Valid RegisterRequest request) {
        AppUser user = userService.register(request, Role.USER);
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, userService.toResponse(user));
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody @Valid LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password())
        );
        AppUser user = (AppUser) auth.getPrincipal();
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, userService.toResponse(user));
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal AppUser user) {
        return userService.toResponse(user);
    }
}

