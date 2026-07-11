package com.example.maintenance.dto;

import com.example.maintenance.entity.Priority;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class ResolutionPolicyRequest {

    @NotNull(message = "Priority is required")
    private Priority priority;

    @NotNull(message = "Resolution time is required")
    @Min(value = 1, message = "Resolution time must be at least 1 hour")
    private Integer resolutionTimeHours;

    public ResolutionPolicyRequest() {}

    public ResolutionPolicyRequest(Priority priority, Integer resolutionTimeHours) {
        this.priority = priority;
        this.resolutionTimeHours = resolutionTimeHours;
    }

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }

    public Integer getResolutionTimeHours() {
        return resolutionTimeHours;
    }

    public void setResolutionTimeHours(Integer resolutionTimeHours) {
        this.resolutionTimeHours = resolutionTimeHours;
    }
}
