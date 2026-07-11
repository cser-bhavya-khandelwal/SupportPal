package com.example.maintenance.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Filter;
import java.time.LocalDateTime;

@Entity
@Table(name = "maintenance_requests", indexes = {
    @Index(name = "idx_req_tenant", columnList = "tenant_id"),
    @Index(name = "idx_req_status", columnList = "status"),
    @Index(name = "idx_req_priority", columnList = "priority"),
    @Index(name = "idx_req_assigned", columnList = "assigned_to_id"),
    @Index(name = "idx_req_due_at", columnList = "due_at")
})
@Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
public class MaintenanceRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.OPEN;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_by_id", nullable = false)
    private User reportedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    @Column(name = "repair_note", length = 1000)
    private String repairNote;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "due_at")
    private LocalDateTime dueAt;

    @Column(nullable = false)
    private boolean overdue = false;

    @Column(name = "overdue_at")
    private LocalDateTime overdueAt;

    public MaintenanceRequest() {}

    public MaintenanceRequest(Long id, Tenant tenant, String title, String description, Category category, Status status,
                              Priority priority, User reportedBy, User assignedTo, String repairNote, LocalDateTime createdAt,
                              LocalDateTime updatedAt, LocalDateTime dueAt, boolean overdue, LocalDateTime overdueAt) {
        this.id = id;
        this.tenant = tenant;
        this.title = title;
        this.description = description;
        this.category = category;
        this.status = status != null ? status : Status.OPEN;
        this.priority = priority;
        this.reportedBy = reportedBy;
        this.assignedTo = assignedTo;
        this.repairNote = repairNote;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.dueAt = dueAt;
        this.overdue = overdue;
        this.overdueAt = overdueAt;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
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

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }

    public User getReportedBy() {
        return reportedBy;
    }

    public void setReportedBy(User reportedBy) {
        this.reportedBy = reportedBy;
    }

    public User getAssignedTo() {
        return assignedTo;
    }

    public void setAssignedTo(User assignedTo) {
        this.assignedTo = assignedTo;
    }

    public String getRepairNote() {
        return repairNote;
    }

    public void setRepairNote(String repairNote) {
        this.repairNote = repairNote;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getDueAt() {
        return dueAt;
    }

    public void setDueAt(LocalDateTime dueAt) {
        this.dueAt = dueAt;
    }

    public boolean isOverdue() {
        return overdue;
    }

    public void setOverdue(boolean overdue) {
        this.overdue = overdue;
    }

    public LocalDateTime getOverdueAt() {
        return overdueAt;
    }

    public void setOverdueAt(LocalDateTime overdueAt) {
        this.overdueAt = overdueAt;
    }

    public static MaintenanceRequestBuilder builder() {
        return new MaintenanceRequestBuilder();
    }

    public static class MaintenanceRequestBuilder {
        private Long id;
        private Tenant tenant;
        private String title;
        private String description;
        private Category category;
        private Status status = Status.OPEN;
        private Priority priority;
        private User reportedBy;
        private User assignedTo;
        private String repairNote;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime dueAt;
        private boolean overdue = false;
        private LocalDateTime overdueAt;

        public MaintenanceRequestBuilder id(Long id) { this.id = id; return this; }
        public MaintenanceRequestBuilder tenant(Tenant tenant) { this.tenant = tenant; return this; }
        public MaintenanceRequestBuilder title(String title) { this.title = title; return this; }
        public MaintenanceRequestBuilder description(String description) { this.description = description; return this; }
        public MaintenanceRequestBuilder category(Category category) { this.category = category; return this; }
        public MaintenanceRequestBuilder status(Status status) { this.status = status; return this; }
        public MaintenanceRequestBuilder priority(Priority priority) { this.priority = priority; return this; }
        public MaintenanceRequestBuilder reportedBy(User reportedBy) { this.reportedBy = reportedBy; return this; }
        public MaintenanceRequestBuilder assignedTo(User assignedTo) { this.assignedTo = assignedTo; return this; }
        public MaintenanceRequestBuilder repairNote(String repairNote) { this.repairNote = repairNote; return this; }
        public MaintenanceRequestBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public MaintenanceRequestBuilder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }
        public MaintenanceRequestBuilder dueAt(LocalDateTime dueAt) { this.dueAt = dueAt; return this; }
        public MaintenanceRequestBuilder overdue(boolean overdue) { this.overdue = overdue; return this; }
        public MaintenanceRequestBuilder overdueAt(LocalDateTime overdueAt) { this.overdueAt = overdueAt; return this; }

        public MaintenanceRequest build() {
            return new MaintenanceRequest(id, tenant, title, description, category, status, priority, reportedBy, assignedTo, repairNote, createdAt, updatedAt, dueAt, overdue, overdueAt);
        }
    }
}
