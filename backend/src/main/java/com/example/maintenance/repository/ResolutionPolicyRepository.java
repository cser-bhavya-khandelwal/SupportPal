package com.example.maintenance.repository;

import com.example.maintenance.entity.Priority;
import com.example.maintenance.entity.ResolutionPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ResolutionPolicyRepository extends JpaRepository<ResolutionPolicy, Long> {
    Optional<ResolutionPolicy> findByPriority(Priority priority);
    Optional<ResolutionPolicy> findByTenantIdAndPriority(Long tenantId, Priority priority);
}
