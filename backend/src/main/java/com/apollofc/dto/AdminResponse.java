package com.apollofc.dto;

import com.apollofc.entity.Admin;

public class AdminResponse {

    private Long id;
    private String username;
    private String name;
    private String role;
    private boolean mustChangePassword;

    public static AdminResponse from(Admin admin) {
        AdminResponse dto = new AdminResponse();
        dto.id = admin.getId();
        dto.username = admin.getUsername();
        dto.name = admin.getName();
        dto.role = admin.getRole().name();
        dto.mustChangePassword = admin.getMustChangePassword();
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public boolean isMustChangePassword() { return mustChangePassword; }
    public void setMustChangePassword(boolean mustChangePassword) { this.mustChangePassword = mustChangePassword; }
}
