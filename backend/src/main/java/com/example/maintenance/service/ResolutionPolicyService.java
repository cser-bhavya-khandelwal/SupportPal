package com.example.maintenance.service;

import com.example.maintenance.dto.ResolutionPolicyRequest;
import com.example.maintenance.dto.ResolutionPolicyResponse;
import com.example.maintenance.entity.Priority;
import com.example.maintenance.entity.ResolutionPolicy;
import com.example.maintenance.entity.Tenant;
import com.example.maintenance.exception.BadRequestException;
import com.example.maintenance.exception.ResourceNotFoundException;
import com.example.maintenance.repository.ResolutionPolicyRepository;
import com.example.maintenance.repository.TenantRepository;
import com.example.maintenance.security.UserPrincipal;
import com.example.maintenance.tenant.TenantContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResolutionPolicyService {

    @Autowired
    private ResolutionPolicyRepository policyRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @Transactional
    public ResolutionPolicyResponse createPolicy(ResolutionPolicyRequest request, UserPrincipal managerPrincipal) {
        // Check if policy for this priority already exists in the tenant
        if (policyRepository.findByPriority(request.getPriority()).isPresent()) {
            throw new BadRequestException("A resolution policy for priority " + request.getPriority() + " already exists.");
        }

        Tenant tenant = tenantRepository.findById(managerPrincipal.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        ResolutionPolicy policy = ResolutionPolicy.builder()
                .tenant(tenant)
                .priority(request.getPriority())
                .resolutionTimeHours(request.getResolutionTimeHours())
                .build();

        ResolutionPolicy saved = policyRepository.save(policy);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ResolutionPolicyResponse> listPolicies() {
        List<ResolutionPolicy> policies = policyRepository.findAll();
        return policies.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private ResolutionPolicy getAndValidatePolicy(Long id) {
        ResolutionPolicy policy = policyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resolution policy not found with ID " + id));
        if (!policy.getTenant().getId().equals(TenantContext.getCurrentTenant())) {
            throw new ResourceNotFoundException("Resolution policy not found with ID " + id);
        }
        return policy;
    }

    @Transactional(readOnly = true)
    public ResolutionPolicyResponse getPolicy(Long id) {
        ResolutionPolicy policy = getAndValidatePolicy(id);
        return mapToResponse(policy);
    }

    @Transactional
    public ResolutionPolicyResponse updatePolicy(Long id, ResolutionPolicyRequest request) {
        ResolutionPolicy policy = getAndValidatePolicy(id);

        // If priority is changing, make sure there's no conflict
        if (policy.getPriority() != request.getPriority()) {
            if (policyRepository.findByPriority(request.getPriority()).isPresent()) {
                throw new BadRequestException("A resolution policy for priority " + request.getPriority() + " already exists.");
            }
        }

        policy.setPriority(request.getPriority());
        policy.setResolutionTimeHours(request.getResolutionTimeHours());

        ResolutionPolicy updated = policyRepository.save(policy);
        return mapToResponse(updated);
    }

    @Transactional
    public void deletePolicy(Long id) {
        ResolutionPolicy policy = getAndValidatePolicy(id);
        policyRepository.delete(policy);
    }

    private ResolutionPolicyResponse mapToResponse(ResolutionPolicy policy) {
        return ResolutionPolicyResponse.builder()
                .id(policy.getId())
                .tenantId(policy.getTenant().getId())
                .priority(policy.getPriority().name())
                .resolutionTimeHours(policy.getResolutionTimeHours())
                .build();
    }
}
