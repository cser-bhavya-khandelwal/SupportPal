package com.example.maintenance.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Filter;
import java.time.LocalDateTime;

@Entity
@Table(name = "overdue_events", indexes = {
    @Index(name = "idx_event_tenant", columnList = "tenant_id")
})
@Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
public class OverdueEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maintenance_request_id", nullable = false)
    private MaintenanceRequest maintenanceRequest;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_priority", nullable = false)
    private Priority previousPriority;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_priority", nullable = false)
    private Priority newPriority;

    @Column(name = "detected_at", nullable = false)
    private LocalDateTime detectedAt;

    public OverdueEvent() {}

    public OverdueEvent(Long id, Tenant tenant, MaintenanceRequest maintenanceRequest, Priority previousPriority, Priority newPriority, LocalDateTime detectedAt) {
        this.id = id;
        this.tenant = tenant;
        this.maintenanceRequest = maintenanceRequest;
        this.previousPriority = previousPriority;
        this.newPriority = newPriority;
        this.detectedAt = detectedAt;
    }

    @PrePersist
    protected void onCreate() {
        this.detectedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public MaintenanceRequest getMaintenanceRequest() {
        return maintenanceRequest;
    }

    public void setMaintenanceRequest(MaintenanceRequest maintenanceRequest) {
        this.maintenanceRequest = maintenanceRequest;
    }

    public Priority getPreviousPriority() {
        return previousPriority;
    }

    public void setPreviousPriority(Priority previousPriority) {
        this.previousPriority = previousPriority;
    }

    public Priority getNewPriority() {
        return newPriority;
    }

    public void setNewPriority(Priority newPriority) {
        this.newPriority = newPriority;
    }

    public LocalDateTime getDetectedAt() {
        return detectedAt;
    }

    public void setDetectedAt(LocalDateTime detectedAt) {
        this.detectedAt = detectedAt;
    }

    public static OverdueEventBuilder builder() {
        return new OverdueEventBuilder();
    }

    public static class OverdueEventBuilder {
        private Long id;
        private Tenant tenant;
        private MaintenanceRequest maintenanceRequest;
        private Priority previousPriority;
        private Priority newPriority;
        private LocalDateTime detectedAt;

        public OverdueEventBuilder id(Long id) { this.id = id; return this; }
        public OverdueEventBuilder tenant(Tenant tenant) { this.tenant = tenant; return this; }
        public OverdueEventBuilder maintenanceRequest(MaintenanceRequest maintenanceRequest) { this.maintenanceRequest = maintenanceRequest; return this; }
        public OverdueEventBuilder previousPriority(Priority previousPriority) { this.previousPriority = previousPriority; return this; }
        public OverdueEventBuilder newPriority(Priority newPriority) { this.newPriority = newPriority; return this; }
        public OverdueEventBuilder detectedAt(LocalDateTime detectedAt) { this.detectedAt = detectedAt; return this; }

        public OverdueEvent build() {
            return new OverdueEvent(id, tenant, maintenanceRequest, previousPriority, newPriority, detectedAt);
        }
    }
}
