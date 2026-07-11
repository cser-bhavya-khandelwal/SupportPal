package com.example.maintenance.dto;

public class LoginResponse {
    private String token;
    private Long userId;
    private String name;
    private String role;
    private Long tenantId;
    private String tenantName;
    private boolean mustChangePassword;

    public LoginResponse() {}

    public LoginResponse(String token, Long userId, String name, String role, Long tenantId, String tenantName, boolean mustChangePassword) {
        this.token = token;
        this.userId = userId;
        this.name = name;
        this.role = role;
        this.tenantId = tenantId;
        this.tenantName = tenantName;
        this.mustChangePassword = mustChangePassword;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getTenantId() {
        return tenantId;
    }

    public void setTenantId(Long tenantId) {
        this.tenantId = tenantId;
    }

    public String getTenantName() {
        return tenantName;
    }

    public void setTenantName(String tenantName) {
        this.tenantName = tenantName;
    }

    public boolean isMustChangePassword() {
        return mustChangePassword;
    }

    public void setMustChangePassword(boolean mustChangePassword) {
        this.mustChangePassword = mustChangePassword;
    }

    public static LoginResponseBuilder builder() {
        return new LoginResponseBuilder();
    }

    public static class LoginResponseBuilder {
        private String token;
        private Long userId;
        private String name;
        private String role;
        private Long tenantId;
        private String tenantName;
        private boolean mustChangePassword;

        public LoginResponseBuilder token(String token) { this.token = token; return this; }
        public LoginResponseBuilder userId(Long userId) { this.userId = userId; return this; }
        public LoginResponseBuilder name(String name) { this.name = name; return this; }
        public LoginResponseBuilder role(String role) { this.role = role; return this; }
        public LoginResponseBuilder tenantId(Long tenantId) { this.tenantId = tenantId; return this; }
        public LoginResponseBuilder tenantName(String tenantName) { this.tenantName = tenantName; return this; }
        public LoginResponseBuilder mustChangePassword(boolean mustChangePassword) { this.mustChangePassword = mustChangePassword; return this; }

        public LoginResponse build() {
            return new LoginResponse(token, userId, name, role, tenantId, tenantName, mustChangePassword);
        }
    }
}
