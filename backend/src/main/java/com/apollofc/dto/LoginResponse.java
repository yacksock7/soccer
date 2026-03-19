package com.apollofc.dto;

public class LoginResponse {

    private String token;
    private AdminResponse admin;
    private boolean mustChangePassword;

    public LoginResponse(String token, AdminResponse admin, boolean mustChangePassword) {
        this.token = token;
        this.admin = admin;
        this.mustChangePassword = mustChangePassword;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public AdminResponse getAdmin() { return admin; }
    public void setAdmin(AdminResponse admin) { this.admin = admin; }

    public boolean isMustChangePassword() { return mustChangePassword; }
    public void setMustChangePassword(boolean mustChangePassword) { this.mustChangePassword = mustChangePassword; }
}
