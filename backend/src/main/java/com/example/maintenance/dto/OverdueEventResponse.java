package com.example.maintenance.dto;

import java.time.LocalDateTime;

public class OverdueEventResponse {
    private Long id;
    private Long tenantId;
    private Long requestId;
    private String requestTitle;
    private String previousPriority;
    private String newPriority;
    private LocalDateTime detectedAt;

    public OverdueEventResponse() {}

    public OverdueEventResponse(Long id, Long tenantId, Long requestId, String requestTitle, String previousPriority, String newPriority, LocalDateTime detectedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.requestId = requestId;
        this.requestTitle = requestTitle;
        this.previousPriority = previousPriority;
        this.newPriority = newPriority;
        this.detectedAt = detectedAt;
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

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public String getRequestTitle() {
        return requestTitle;
    }

    public void setRequestTitle(String requestTitle) {
        this.requestTitle = requestTitle;
    }

    public String getPreviousPriority() {
        return previousPriority;
    }

    public void setPreviousPriority(String previousPriority) {
        this.previousPriority = previousPriority;
    }

    public String getNewPriority() {
        return newPriority;
    }

    public void setNewPriority(String newPriority) {
        this.newPriority = newPriority;
    }

    public LocalDateTime getDetectedAt() {
        return detectedAt;
    }

    public void setDetectedAt(LocalDateTime detectedAt) {
        this.detectedAt = detectedAt;
    }

    public static OverdueEventResponseBuilder builder() {
        return new OverdueEventResponseBuilder();
    }

    public static class OverdueEventResponseBuilder {
        private Long id;
        private Long tenantId;
        private Long requestId;
        private String requestTitle;
        private String previousPriority;
        private String newPriority;
        private LocalDateTime detectedAt;

        public OverdueEventResponseBuilder id(Long id) { this.id = id; return this; }
        public OverdueEventResponseBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }
        public OverdueEventResponseBuilder requestId(Long requestId) { this.requestId = requestId; return this; }
        public OverdueEventResponseBuilder requestTitle(String requestTitle) { this.requestTitle = requestTitle; return this; }
        public OverdueEventResponseBuilder previousPriority(String previousPriority) { this.previousPriority = previousPriority; return this; }
        public OverdueEventResponseBuilder newPriority(String newPriority) { this.newPriority = newPriority; return this; }
        public OverdueEventResponseBuilder detectedAt(LocalDateTime detectedAt) { this.detectedAt = detectedAt; return this; }

        public OverdueEventResponse build() {
            return new OverdueEventResponse(id, tenantId, requestId, requestTitle, previousPriority, newPriority, detectedAt);
        }
    }
}
