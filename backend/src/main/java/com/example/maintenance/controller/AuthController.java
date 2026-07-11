package com.example.maintenance.controller;

import com.example.maintenance.dto.LoginRequest;
import com.example.maintenance.dto.LoginResponse;
import com.example.maintenance.dto.TenantRegistrationRequest;
import com.example.maintenance.dto.UserResponse;
import com.example.maintenance.service.AuthService;
import com.example.maintenance.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Endpoints for login and authentication")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and return JWT token")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register-tenant")
    @Operation(summary = "Register a new tenant organization and its manager")
    public ResponseEntity<UserResponse> registerTenant(@Valid @RequestBody TenantRegistrationRequest request) {
        UserResponse response = userService.registerTenant(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }
}
