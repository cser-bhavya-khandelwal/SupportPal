package com.example.maintenance.repository;

import com.example.maintenance.entity.MaintenanceRequest;
import com.example.maintenance.entity.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {
    List<MaintenanceRequest> findByReportedById(Long userId);
    List<MaintenanceRequest> findByAssignedToId(Long staffId);
    List<MaintenanceRequest> findByOverdueTrue();
    List<MaintenanceRequest> findByDueAtBeforeAndStatusNotAndOverdueFalse(LocalDateTime dateTime, Status status);
}
