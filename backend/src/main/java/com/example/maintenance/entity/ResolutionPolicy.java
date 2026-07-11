package com.example.maintenance.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Filter;

@Entity
@Table(name = "resolution_policies", uniqueConstraints = {
    @UniqueConstraint(name = "uc_tenant_priority", columnNames = {"tenant_id", "priority"})
}, indexes = {
    @Index(name = "idx_policy_tenant", columnList = "tenant_id")
})
@Filter(name = "tenantFilter", condition = "tenant_id = :tenantId")
public class ResolutionPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority;

    @Column(name = "resolution_time_hours", nullable = false)
    private int resolutionTimeHours;

    public ResolutionPolicy() {}

    public ResolutionPolicy(Long id, Tenant tenant, Priority priority, int resolutionTimeHours) {
        this.id = id;
        this.tenant = tenant;
        this.priority = priority;
        this.resolutionTimeHours = resolutionTimeHours;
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

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }

    public int getResolutionTimeHours() {
        return resolutionTimeHours;
    }

    public void setResolutionTimeHours(int resolutionTimeHours) {
        this.resolutionTimeHours = resolutionTimeHours;
    }

    public static ResolutionPolicyBuilder builder() {
        return new ResolutionPolicyBuilder();
    }

    public static class ResolutionPolicyBuilder {
        private Long id;
        private Tenant tenant;
        private Priority priority;
        private int resolutionTimeHours;

        public ResolutionPolicyBuilder id(Long id) { this.id = id; return this; }
        public ResolutionPolicyBuilder tenant(Tenant tenant) { this.tenant = tenant; return this; }
        public ResolutionPolicyBuilder priority(Priority priority) { this.priority = priority; return this; }
        public ResolutionPolicyBuilder resolutionTimeHours(int resolutionTimeHours) { this.resolutionTimeHours = resolutionTimeHours; return this; }

        public ResolutionPolicy build() {
            return new ResolutionPolicy(id, tenant, priority, resolutionTimeHours);
        }
    }
}
