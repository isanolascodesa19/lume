package com.lume.backend.worker;

import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;

public class WorkerRequest {

    @NotBlank
    private String name;

    @Email
    private String email;

    private WorkerRole role = WorkerRole.WORKER;

    private boolean active = true;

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

    public WorkerRole getRole() {
        return role;
    }

    public void setRole(WorkerRole role) {
        this.role = role;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
