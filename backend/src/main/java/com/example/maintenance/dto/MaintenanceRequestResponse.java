package com.example.maintenance.dto;

import java.time.LocalDateTime;

public class MaintenanceRequestResponse {
    private Long id;
    private Long tenantId;
    private String title;
    private String description;
    private String category;
    private String status;
    private String priority;
    private UserBriefResponse reportedBy;
    private UserBriefResponse assignedTo;
    private String repairNote;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime dueAt;
    private boolean overdue;
    private LocalDateTime overdueAt;

    public MaintenanceRequestResponse() {}

    public MaintenanceRequestResponse(Long id, Long tenantId, String title, String description, String category,
                                      String status, String priority, UserBriefResponse reportedBy, UserBriefResponse assignedTo,
                                      String repairNote, LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime dueAt,
                                      boolean overdue, LocalDateTime overdueAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.title = title;
        this.description = description;
        this.category = category;
        this.status = status;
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

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTenantId() {
        return tenantId;
    }

    public void setTenantId(Long tenantId) {
        this.tenantId = tenantId;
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

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public UserBriefResponse getReportedBy() {
        return reportedBy;
    }

    public void setReportedBy(UserBriefResponse reportedBy) {
        this.reportedBy = reportedBy;
    }

    public UserBriefResponse getAssignedTo() {
        return assignedTo;
    }

    public void setAssignedTo(UserBriefResponse assignedTo) {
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

    public static MaintenanceRequestResponseBuilder builder() {
        return new MaintenanceRequestResponseBuilder();
    }

    public static class MaintenanceRequestResponseBuilder {
        private Long id;
        private Long tenantId;
        private String title;
        private String description;
        private String category;
        private String status;
        private String priority;
        private UserBriefResponse reportedBy;
        private UserBriefResponse assignedTo;
        private String repairNote;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime dueAt;
        private boolean overdue;
        private LocalDateTime overdueAt;

        public MaintenanceRequestResponseBuilder id(Long id) { this.id = id; return this; }
        public MaintenanceRequestResponseBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }
        public MaintenanceRequestResponseBuilder title(String title) { this.title = title; return this; }
        public MaintenanceRequestResponseBuilder description(String description) { this.description = description; return this; }
        public MaintenanceRequestResponseBuilder category(String category) { this.category = category; return this; }
        public MaintenanceRequestResponseBuilder status(String status) { this.status = status; return this; }
        public MaintenanceRequestResponseBuilder priority(String priority) { this.priority = priority; return this; }
        public MaintenanceRequestResponseBuilder reportedBy(UserBriefResponse reportedBy) { this.reportedBy = reportedBy; return this; }
        public MaintenanceRequestResponseBuilder assignedTo(UserBriefResponse assignedTo) { this.assignedTo = assignedTo; return this; }
        public MaintenanceRequestResponseBuilder repairNote(String repairNote) { this.repairNote = repairNote; return this; }
        public MaintenanceRequestResponseBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public MaintenanceRequestResponseBuilder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }
        public MaintenanceRequestResponseBuilder dueAt(LocalDateTime dueAt) { this.dueAt = dueAt; return this; }
        public MaintenanceRequestResponseBuilder overdue(boolean overdue) { this.overdue = overdue; return this; }
        public MaintenanceRequestResponseBuilder overdueAt(LocalDateTime overdueAt) { this.overdueAt = overdueAt; return this; }

        public MaintenanceRequestResponse build() {
            return new MaintenanceRequestResponse(id, tenantId, title, description, category, status, priority, reportedBy, assignedTo, repairNote, createdAt, updatedAt, dueAt, overdue, overdueAt);
        }
    }
}
