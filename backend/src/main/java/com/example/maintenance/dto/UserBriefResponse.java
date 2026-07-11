package com.example.maintenance.dto;

public class UserBriefResponse {
    private Long id;
    private String name;
    private String email;

    public UserBriefResponse() {}

    public UserBriefResponse(Long id, String name, String email) {
        this.id = id;
        this.name = name;
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public static UserBriefResponseBuilder builder() {
        return new UserBriefResponseBuilder();
    }

    public static class UserBriefResponseBuilder {
        private Long id;
        private String name;
        private String email;

        public UserBriefResponseBuilder id(Long id) { this.id = id; return this; }
        public UserBriefResponseBuilder name(String name) { this.name = name; return this; }
        public UserBriefResponseBuilder email(String email) { this.email = email; return this; }

        public UserBriefResponse build() {
            return new UserBriefResponse(id, name, email);
        }
    }
}
