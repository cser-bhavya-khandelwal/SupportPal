package com.example.maintenance.service;

import com.example.maintenance.entity.MaintenanceRequest;
import com.example.maintenance.entity.OverdueEvent;
import com.example.maintenance.entity.Priority;
import com.example.maintenance.repository.MaintenanceRequestRepository;
import com.example.maintenance.repository.OverdueEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class OverdueProcessorService {

    @Autowired
    private MaintenanceRequestRepository requestRepository;

    @Autowired
    private OverdueEventRepository eventRepository;

    @Transactional
    public void processOverdueRequest(MaintenanceRequest request) {
        Priority prevPriority = request.getPriority();
        Priority newPriority = calculateEscalatedPriority(prevPriority);

        // 1. Mark overdue = true
        request.setOverdue(true);

        // 2. Store overdueAt
        request.setOverdueAt(LocalDateTime.now());

        // 3. Update priority to the escalated one
        request.setPriority(newPriority);

        // 4. Save request changes
        requestRepository.save(request);

        // 5. Create and save OverdueEvent audit log
        OverdueEvent event = OverdueEvent.builder()
                .tenant(request.getTenant())
                .maintenanceRequest(request)
                .previousPriority(prevPriority)
                .newPriority(newPriority)
                .detectedAt(LocalDateTime.now())
                .build();

        eventRepository.save(event);
    }

    private Priority calculateEscalatedPriority(Priority priority) {
        switch (priority) {
            case LOW:
                return Priority.MEDIUM;
            case MEDIUM:
            case HIGH:
            default:
                return Priority.HIGH;
        }
    }
}
