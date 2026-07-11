package com.example.maintenance.controller;

import com.example.maintenance.dto.MaintenanceRequestCreateRequest;
import com.example.maintenance.dto.MaintenanceRequestResponse;
import com.example.maintenance.dto.MaintenanceRequestUpdateRequest;
import com.example.maintenance.entity.Priority;
import com.example.maintenance.security.UserPrincipal;
import com.example.maintenance.service.MaintenanceRequestService;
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
@RequestMapping("/api/requests")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Maintenance Requests", description = "Endpoints for creating, viewing, assigning, and updating maintenance requests")
public class MaintenanceRequestController {

    @Autowired
    private MaintenanceRequestService requestService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Create a new maintenance request (USER only)")
    public ResponseEntity<MaintenanceRequestResponse> createRequest(
            @Valid @RequestBody MaintenanceRequestCreateRequest request,
            @AuthenticationPrincipal UserPrincipal reporterPrincipal) {
        MaintenanceRequestResponse response = requestService.createRequest(request, reporterPrincipal);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    @Operation(summary = "List maintenance requests based on user role (USER: reported, STAFF: assigned, MANAGER: all)")
    public ResponseEntity<List<MaintenanceRequestResponse>> listRequests(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<MaintenanceRequestResponse> response = requestService.listRequests(principal);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/overdue")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "List all overdue maintenance requests in the tenant (MANAGER only)")
    public ResponseEntity<List<MaintenanceRequestResponse>> listOverdueRequests() {
        List<MaintenanceRequestResponse> response = requestService.listOverdueRequests();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed information of a maintenance request")
    public ResponseEntity<MaintenanceRequestResponse> getRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        MaintenanceRequestResponse response = requestService.getRequest(id, principal);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/assign")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Assign a maintenance request to a staff member (MANAGER only)")
    public ResponseEntity<MaintenanceRequestResponse> assignRequest(
            @PathVariable Long id,
            @RequestParam Long staffId,
            @AuthenticationPrincipal UserPrincipal managerPrincipal) {
        MaintenanceRequestResponse response = requestService.assignRequest(id, staffId, managerPrincipal);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/priority")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Change the priority of a maintenance request (MANAGER only)")
    public ResponseEntity<MaintenanceRequestResponse> changePriority(
            @PathVariable Long id,
            @RequestParam Priority priority) {
        MaintenanceRequestResponse response = requestService.changePriority(id, priority);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('STAFF')")
    @Operation(summary = "Update status and repair notes for an assigned request (STAFF only)")
    public ResponseEntity<MaintenanceRequestResponse> updateStatusAndNotes(
            @PathVariable Long id,
            @Valid @RequestBody MaintenanceRequestUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal staffPrincipal) {
        MaintenanceRequestResponse response = requestService.updateStatusAndNotes(id, request, staffPrincipal);
        return ResponseEntity.ok(response);
    }
}
