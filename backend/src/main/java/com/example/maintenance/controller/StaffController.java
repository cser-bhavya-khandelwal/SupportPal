package com.example.maintenance.controller;

import com.example.maintenance.dto.UserCreateRequest;
import com.example.maintenance.dto.UserResponse;
import com.example.maintenance.dto.UserUpdateRequest;
import com.example.maintenance.security.UserPrincipal;
import com.example.maintenance.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/staff")
@PreAuthorize("hasRole('MANAGER')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Staff Management", description = "Endpoints for managers to manage staff members (MANAGER only)")
public class StaffController {

    @Autowired
    private UserService userService;

    @PostMapping
    @Operation(summary = "Create a new staff member for the tenant")
    public ResponseEntity<UserResponse> createStaff(
            @Valid @RequestBody UserCreateRequest request,
            @AuthenticationPrincipal UserPrincipal managerPrincipal) {
        UserResponse response = userService.createStaff(request, managerPrincipal);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    @Operation(summary = "List all staff members in the tenant")
    public ResponseEntity<List<UserResponse>> listStaff() {
        List<UserResponse> response = userService.listStaff();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed information of a staff member")
    public ResponseEntity<UserResponse> getStaff(@PathVariable Long id) {
        UserResponse response = userService.getStaff(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update details of a staff member")
    public ResponseEntity<UserResponse> updateStaff(
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateRequest request) {
        UserResponse response = userService.updateStaff(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Disable a staff member")
    public ResponseEntity<Void> disableStaff(@PathVariable Long id) {
        userService.disableStaff(id);
        return ResponseEntity.noContent().build();
    }
}
