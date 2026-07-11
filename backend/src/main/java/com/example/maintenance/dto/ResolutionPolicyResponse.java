package com.example.maintenance.dto;

public class ResolutionPolicyResponse {
    private Long id;
    private Long tenantId;
    private String priority;
    private int resolutionTimeHours;

    public ResolutionPolicyResponse() {}

    public ResolutionPolicyResponse(Long id, Long tenantId, String priority, int resolutionTimeHours) {
        this.id = id;
        this.tenantId = tenantId;
        this.priority = priority;
        this.resolutionTimeHours = resolutionTimeHours;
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

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public int getResolutionTimeHours() {
        return resolutionTimeHours;
    }

    public void setResolutionTimeHours(int resolutionTimeHours) {
        this.resolutionTimeHours = resolutionTimeHours;
    }

    public static ResolutionPolicyResponseBuilder builder() {
        return new ResolutionPolicyResponseBuilder();
    }

    public static class ResolutionPolicyResponseBuilder {
        private Long id;
        private Long tenantId;
        private String priority;
        private int resolutionTimeHours;

        public ResolutionPolicyResponseBuilder id(Long id) { this.id = id; return this; }
        public ResolutionPolicyResponseBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }
        public ResolutionPolicyResponseBuilder priority(String priority) { this.priority = priority; return this; }
        public ResolutionPolicyResponseBuilder resolutionTimeHours(int resolutionTimeHours) { this.resolutionTimeHours = resolutionTimeHours; return this; }

        public ResolutionPolicyResponse build() {
            return new ResolutionPolicyResponse(id, tenantId, priority, resolutionTimeHours);
        }
    }
}
