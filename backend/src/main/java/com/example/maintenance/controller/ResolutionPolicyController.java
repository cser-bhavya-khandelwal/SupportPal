package com.example.maintenance.controller;

import com.example.maintenance.dto.ResolutionPolicyRequest;
import com.example.maintenance.dto.ResolutionPolicyResponse;
import com.example.maintenance.security.UserPrincipal;
import com.example.maintenance.service.ResolutionPolicyService;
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
@RequestMapping("/api/policies")
@PreAuthorize("hasRole('MANAGER')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Resolution Policies", description = "Endpoints for managers to configure tenant resolution policies (MANAGER only)")
public class ResolutionPolicyController {

    @Autowired
    private ResolutionPolicyService policyService;

    @PostMapping
    @Operation(summary = "Create a new resolution policy for a priority level")
    public ResponseEntity<ResolutionPolicyResponse> createPolicy(
            @Valid @RequestBody ResolutionPolicyRequest request,
            @AuthenticationPrincipal UserPrincipal managerPrincipal) {
        ResolutionPolicyResponse response = policyService.createPolicy(request, managerPrincipal);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    @Operation(summary = "List all resolution policies for the tenant")
    public ResponseEntity<List<ResolutionPolicyResponse>> listPolicies() {
        List<ResolutionPolicyResponse> response = policyService.listPolicies();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed information of a resolution policy")
    public ResponseEntity<ResolutionPolicyResponse> getPolicy(@PathVariable Long id) {
        ResolutionPolicyResponse response = policyService.getPolicy(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update resolution time hours or priority level for a policy")
    public ResponseEntity<ResolutionPolicyResponse> updatePolicy(
            @PathVariable Long id,
            @Valid @RequestBody ResolutionPolicyRequest request) {
        ResolutionPolicyResponse response = policyService.updatePolicy(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a resolution policy")
    public ResponseEntity<Void> deletePolicy(@PathVariable Long id) {
        policyService.deletePolicy(id);
        return ResponseEntity.noContent().build();
    }
}
