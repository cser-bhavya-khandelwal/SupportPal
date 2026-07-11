package com.example.maintenance.dto;

import com.example.maintenance.entity.Status;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class MaintenanceRequestUpdateRequest {

    @NotNull(message = "Status is required")
    private Status status;

    @Size(max = 1000, message = "Repair note cannot exceed 1000 characters")
    private String repairNote;

    public MaintenanceRequestUpdateRequest() {}

    public MaintenanceRequestUpdateRequest(Status status, String repairNote) {
        this.status = status;
        this.repairNote = repairNote;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public String getRepairNote() {
        return repairNote;
    }

    public void setRepairNote(String repairNote) {
        this.repairNote = repairNote;
    }
}
