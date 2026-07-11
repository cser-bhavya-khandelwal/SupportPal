package com.example.maintenance.service;

import com.example.maintenance.entity.MaintenanceRequest;
import com.example.maintenance.entity.Status;
import com.example.maintenance.repository.MaintenanceRequestRepository;
import com.example.maintenance.tenant.TenantContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@EnableScheduling
public class OverdueSchedulerService {

    private static final Logger log = LoggerFactory.getLogger(OverdueSchedulerService.class);

    @Autowired
    private MaintenanceRequestRepository requestRepository;

    @Autowired
    private OverdueProcessorService overdueProcessorService;

    // Checks every 10 seconds by default (customizable in application.yml)
    @Scheduled(fixedDelayString = "${app.scheduler.overdue-check-interval-ms:10000}")
    public void checkOverdueRequests() {
        TenantContext.clear(); // Ensure clean ThreadLocal state at the start
        try {
            log.debug("Running scheduled overdue requests check...");
            LocalDateTime now = LocalDateTime.now();

            // Query overdue requests. Since this thread runs with no tenant ID in TenantContext,
            // the TenantFilterAspect will not enable the tenant filter, allowing the query to scan across all tenants.
            List<MaintenanceRequest> overdueRequests = requestRepository
                    .findByDueAtBeforeAndStatusNotAndOverdueFalse(now, Status.COMPLETED);

            if (!overdueRequests.isEmpty()) {
                log.info("Found {} overdue maintenance request(s) to process", overdueRequests.size());
                for (MaintenanceRequest request : overdueRequests) {
                    try {
                        overdueProcessorService.processOverdueRequest(request);
                        log.info("Request ID {} for Tenant ID {} has been escalated successfully", 
                                request.getId(), request.getTenant().getId());
                    } catch (Exception e) {
                        log.error("Failed to process overdue request ID " + request.getId(), e);
                    }
                }
            }
        } finally {
            TenantContext.clear(); // Ensure cleanup of ThreadLocal when the thread returns to the pool
        }
    }
}
