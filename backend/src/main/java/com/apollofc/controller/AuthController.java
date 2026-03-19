package com.apollofc.controller;

import com.apollofc.dto.*;
import com.apollofc.entity.Admin;
import com.apollofc.repository.AdminRepository;
import com.apollofc.security.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(AdminRepository adminRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        Admin admin = adminRepository.findByUsername(request.getUsername())
                .orElse(null);

        if (admin == null || !passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Invalid username or password"));
        }

        String token = jwtUtil.generateToken(admin.getId(), admin.getUsername(), admin.getRole().name());
        AdminResponse adminResponse = AdminResponse.from(admin);

        return ResponseEntity.ok(new LoginResponse(token, adminResponse, admin.getMustChangePassword()));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        // JWT is stateless — client discards the token.
        // If token blacklisting is needed later, it can be added here.
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal String username) {
        if (username == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Not authenticated"));
        }

        Admin admin = adminRepository.findByUsername(username)
                .orElse(null);

        if (admin == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Admin not found"));
        }

        return ResponseEntity.ok(AdminResponse.from(admin));
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@AuthenticationPrincipal String username,
                                            @Valid @RequestBody ChangePasswordRequest request) {
        if (username == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Not authenticated"));
        }

        Admin admin = adminRepository.findByUsername(username)
                .orElse(null);

        if (admin == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Admin not found"));
        }

        if (!passwordEncoder.matches(request.getCurrentPassword(), admin.getPasswordHash())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Current password is incorrect"));
        }

        admin.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        admin.setMustChangePassword(false);
        adminRepository.save(admin);

        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }
}
