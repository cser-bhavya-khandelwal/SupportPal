package com.example.maintenance.service;

import com.example.maintenance.dto.MaintenanceRequestCreateRequest;
import com.example.maintenance.dto.MaintenanceRequestResponse;
import com.example.maintenance.dto.MaintenanceRequestUpdateRequest;
import com.example.maintenance.dto.UserBriefResponse;
import com.example.maintenance.entity.*;
import com.example.maintenance.exception.BadRequestException;
import com.example.maintenance.exception.ResourceNotFoundException;
import com.example.maintenance.repository.MaintenanceRequestRepository;
import com.example.maintenance.repository.ResolutionPolicyRepository;
import com.example.maintenance.repository.TenantRepository;
import com.example.maintenance.repository.UserRepository;
import com.example.maintenance.security.UserPrincipal;
import com.example.maintenance.tenant.TenantContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class MaintenanceRequestService {

    @Autowired
    private MaintenanceRequestRepository requestRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ResolutionPolicyRepository policyRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @Transactional
    public MaintenanceRequestResponse createRequest(MaintenanceRequestCreateRequest request, UserPrincipal reporterPrincipal) {
        // Fetch User and Tenant (these will be loaded correctly and secured)
        User reporter = userRepository.findById(reporterPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Tenant tenant = tenantRepository.findById(reporterPrincipal.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        // Calculate resolution hours based on policy or fallback defaults
        int resolutionHours = getResolutionHours(request.getPriority());

        LocalDateTime dueAt = LocalDateTime.now().plusHours(resolutionHours);

        MaintenanceRequest mRequest = MaintenanceRequest.builder()
                .tenant(tenant)
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .priority(request.getPriority())
                .reportedBy(reporter)
                .status(Status.OPEN)
                .dueAt(dueAt)
                .overdue(false)
                .build();

        MaintenanceRequest saved = requestRepository.save(mRequest);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<MaintenanceRequestResponse> listRequests(UserPrincipal principal) {
        String role = principal.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        List<MaintenanceRequest> list;

        if ("MANAGER".equals(role)) {
            // Manager sees all requests in the tenant
            list = requestRepository.findAll();
        } else if ("STAFF".equals(role)) {
            // Staff sees requests assigned to them
            list = requestRepository.findByAssignedToId(principal.getId());
        } else {
            // Normal user sees requests reported by them
            list = requestRepository.findByReportedById(principal.getId());
        }

        return list.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private MaintenanceRequest getAndValidateRequest(Long id, Long tenantId) {
        MaintenanceRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance request not found with ID " + id));
        if (tenantId == null || !request.getTenant().getId().equals(tenantId)) {
            throw new ResourceNotFoundException("Maintenance request not found with ID " + id);
        }
        return request;
    }

    @Transactional(readOnly = true)
    public MaintenanceRequestResponse getRequest(Long id, UserPrincipal principal) {
        MaintenanceRequest request = getAndValidateRequest(id, principal.getTenantId());

        String role = principal.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");

        // Additional service-level ownership validation
        if ("STAFF".equals(role)) {
            if (request.getAssignedTo() == null || !request.getAssignedTo().getId().equals(principal.getId())) {
                throw new ResourceNotFoundException("Maintenance request not found with ID " + id);
            }
        } else if ("USER".equals(role)) {
            if (!request.getReportedBy().getId().equals(principal.getId())) {
                throw new ResourceNotFoundException("Maintenance request not found with ID " + id);
            }
        }

        return mapToResponse(request);
    }

    @Transactional
    public MaintenanceRequestResponse assignRequest(Long id, Long staffId, UserPrincipal managerPrincipal) {
        MaintenanceRequest request = getAndValidateRequest(id, managerPrincipal.getTenantId());

        // Load staff. If staff is from another tenant, it won't be found because of the Hibernate Filter
        User staff = userRepository.findByIdAndRole(staffId, Role.STAFF)
                .orElseThrow(() -> new BadRequestException("Staff member not found in your organization"));

        request.setAssignedTo(staff);
        if (request.getStatus() == Status.OPEN) {
            request.setStatus(Status.ASSIGNED);
        }

        MaintenanceRequest saved = requestRepository.save(request);
        return mapToResponse(saved);
    }

    @Transactional
    public MaintenanceRequestResponse changePriority(Long id, Priority newPriority) {
        MaintenanceRequest request = getAndValidateRequest(id, TenantContext.getCurrentTenant());

        request.setPriority(newPriority);

        // Recalculate due date based on request creation time and new policy
        int hours = getResolutionHours(newPriority);
        request.setDueAt(request.getCreatedAt().plusHours(hours));

        // If it was marked overdue, recheck if the new due date is in the future
        if (request.isOverdue() && request.getDueAt().isAfter(LocalDateTime.now())) {
            request.setOverdue(false);
            request.setOverdueAt(null);
        }

        MaintenanceRequest saved = requestRepository.save(request);
        return mapToResponse(saved);
    }

    @Transactional
    public MaintenanceRequestResponse updateStatusAndNotes(Long id, MaintenanceRequestUpdateRequest updateRequest, UserPrincipal staffPrincipal) {
        MaintenanceRequest request = getAndValidateRequest(id, staffPrincipal.getTenantId());

        // Enforce assignment check: Staff must not update requests assigned to another staff member
        if (request.getAssignedTo() == null || !request.getAssignedTo().getId().equals(staffPrincipal.getId())) {
            throw new ResourceNotFoundException("Maintenance request not found with ID " + id);
        }

        request.setStatus(updateRequest.getStatus());
        request.setRepairNote(updateRequest.getRepairNote());

        MaintenanceRequest saved = requestRepository.save(request);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<MaintenanceRequestResponse> listOverdueRequests() {
        return requestRepository.findByOverdueTrue().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private int getResolutionHours(Priority priority) {
        Optional<ResolutionPolicy> policy = policyRepository.findByPriority(priority);
        if (policy.isPresent()) {
            return policy.get().getResolutionTimeHours();
        }
        // Fallback default policies if not defined
        switch (priority) {
            case HIGH:
                return 4;
            case MEDIUM:
                return 24;
            case LOW:
            default:
                return 72;
        }
    }

    private MaintenanceRequestResponse mapToResponse(MaintenanceRequest req) {
        UserBriefResponse reporter = UserBriefResponse.builder()
                .id(req.getReportedBy().getId())
                .name(req.getReportedBy().getName())
                .email(req.getReportedBy().getEmail())
                .build();

        UserBriefResponse assignee = null;
        if (req.getAssignedTo() != null) {
            assignee = UserBriefResponse.builder()
                    .id(req.getAssignedTo().getId())
                    .name(req.getAssignedTo().getName())
                    .email(req.getAssignedTo().getEmail())
                    .build();
        }

        return MaintenanceRequestResponse.builder()
                .id(req.getId())
                .tenantId(req.getTenant().getId())
                .title(req.getTitle())
                .description(req.getDescription())
                .category(req.getCategory().name())
                .status(req.getStatus().name())
                .priority(req.getPriority().name())
                .reportedBy(reporter)
                .assignedTo(assignee)
                .repairNote(req.getRepairNote())
                .createdAt(req.getCreatedAt())
                .updatedAt(req.getUpdatedAt())
                .dueAt(req.getDueAt())
                .overdue(req.isOverdue())
                .overdueAt(req.getOverdueAt())
                .build();
    }
}
