package com.lume.backend.customer;

import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;

public class CustomerRequest {

    @NotBlank
    private String name;

    private String phone;

    @Email
    private String email;

    private String notes;

    private Long favoriteTreatmentId;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Long getFavoriteTreatmentId() {
        return favoriteTreatmentId;
    }

    public void setFavoriteTreatmentId(Long favoriteTreatmentId) {
        this.favoriteTreatmentId = favoriteTreatmentId;
    }
}
