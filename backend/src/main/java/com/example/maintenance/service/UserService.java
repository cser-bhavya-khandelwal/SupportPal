package com.example.maintenance.service;

import com.example.maintenance.dto.UserCreateRequest;
import com.example.maintenance.dto.UserResponse;
import com.example.maintenance.dto.UserUpdateRequest;
import com.example.maintenance.dto.ChangePasswordRequest;
import com.example.maintenance.entity.Role;
import com.example.maintenance.entity.Tenant;
import com.example.maintenance.entity.User;
import com.example.maintenance.exception.BadRequestException;
import com.example.maintenance.exception.ResourceNotFoundException;
import com.example.maintenance.repository.GlobalUserLookup;
import com.example.maintenance.repository.TenantRepository;
import com.example.maintenance.repository.UserRepository;
import com.example.maintenance.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Arrays;
import com.example.maintenance.dto.TenantRegistrationRequest;
import com.example.maintenance.entity.Priority;
import com.example.maintenance.entity.ResolutionPolicy;
import com.example.maintenance.repository.ResolutionPolicyRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @Autowired
    private ResolutionPolicyRepository resolutionPolicyRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private GlobalUserLookup globalUserLookup;

    @Transactional
    public UserResponse registerTenant(TenantRegistrationRequest request) {
        // Validate unique email
        if (globalUserLookup.existsByEmail(request.getEmail())) {
            throw new BadRequestException("User with this email already exists");
        }

        // Create the Tenant
        Tenant tenant = Tenant.builder()
                .name(request.getOrganizationName())
                .build();
        tenant = tenantRepository.save(tenant);

        // Create the Manager User
        User manager = User.builder()
                .tenant(tenant)
                .name(request.getManagerName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.MANAGER)
                .enabled(true)
                .build();
        User saved = userRepository.save(manager);

        // Create default ResolutionPolicies
        ResolutionPolicy low = ResolutionPolicy.builder()
                .tenant(tenant)
                .priority(Priority.LOW)
                .resolutionTimeHours(72)
                .build();
        ResolutionPolicy medium = ResolutionPolicy.builder()
                .tenant(tenant)
                .priority(Priority.MEDIUM)
                .resolutionTimeHours(24)
                .build();
        ResolutionPolicy high = ResolutionPolicy.builder()
                .tenant(tenant)
                .priority(Priority.HIGH)
                .resolutionTimeHours(4)
                .build();

        resolutionPolicyRepository.save(low);
        resolutionPolicyRepository.save(medium);
        resolutionPolicyRepository.save(high);

        return mapToResponse(saved);
    }

    @Transactional
    public UserResponse createStaff(UserCreateRequest request, UserPrincipal managerPrincipal) {
        Role targetRole;
        try {
            targetRole = Role.valueOf(request.getRole().toUpperCase());
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new BadRequestException("Invalid role. Role must be STAFF or USER.");
        }

        if (targetRole == Role.MANAGER) {
            throw new BadRequestException("Creating MANAGER roles is not allowed.");
        }

        // Validate unique email
        if (globalUserLookup.existsByEmail(request.getEmail())) {
            throw new BadRequestException("User with this email already exists");
        }

        // Fetch Manager's Tenant
        Tenant tenant = tenantRepository.findById(managerPrincipal.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        User person = User.builder()
                .tenant(tenant)
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(targetRole)
                .enabled(true)
                .mustChangePassword(true)
                .build();

        User saved = userRepository.save(person);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listStaff() {
        List<User> peopleList = userRepository.findByRoleIn(Arrays.asList(Role.STAFF, Role.USER));
        return peopleList.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserResponse getStaff(Long id) {
        User person = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Person not found with ID " + id));
        if (person.getRole() == Role.MANAGER) {
            throw new BadRequestException("Manager records cannot be accessed through this endpoint.");
        }
        return mapToResponse(person);
    }

    @Transactional
    public UserResponse updateStaff(Long id, UserUpdateRequest request) {
        User person = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Person not found with ID " + id));
        if (person.getRole() == Role.MANAGER) {
            throw new BadRequestException("Manager records cannot be modified through this endpoint.");
        }

        // Check email uniqueness if email is changed
        if (!person.getEmail().equalsIgnoreCase(request.getEmail())) {
            if (globalUserLookup.existsByEmail(request.getEmail())) {
                throw new BadRequestException("User with this email already exists");
            }
        }

        person.setName(request.getName());
        person.setEmail(request.getEmail());
        person.setEnabled(request.getEnabled());

        User updated = userRepository.save(person);
        return mapToResponse(updated);
    }

    @Transactional
    public void disableStaff(Long id) {
        User person = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Person not found with ID " + id));
        if (person.getRole() == Role.MANAGER) {
            throw new BadRequestException("Manager records cannot be disabled through this endpoint.");
        }
        person.setEnabled(false);
        userRepository.save(person);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID " + userId));

        // 1. Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        // 2. Verify confirmation match
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("New password and confirmation do not match");
        }

        // 3. Verify same password reuse
        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new BadRequestException("New password cannot be the same as your current password");
        }

        // 4. Update password
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setMustChangePassword(false);
        userRepository.save(user);
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .tenantId(user.getTenant().getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .enabled(user.isEnabled())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
