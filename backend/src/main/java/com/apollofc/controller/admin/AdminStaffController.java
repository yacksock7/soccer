package com.apollofc.controller.admin;

import com.apollofc.dto.StaffDto;
import com.apollofc.dto.StaffRequest;
import com.apollofc.entity.Staff;
import com.apollofc.repository.StaffRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/staff")
public class AdminStaffController {

    private final StaffRepository staffRepository;

    public AdminStaffController(StaffRepository staffRepository) {
        this.staffRepository = staffRepository;
    }

    @PostMapping
    public ResponseEntity<StaffDto> create(@Valid @RequestBody StaffRequest request) {
        Staff staff = new Staff();
        applyFields(staff, request);
        return ResponseEntity.ok(StaffDto.from(staffRepository.save(staff)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody StaffRequest request) {
        Staff staff = staffRepository.findById(id).orElse(null);
        if (staff == null) return ResponseEntity.notFound().build();
        applyFields(staff, request);
        return ResponseEntity.ok(StaffDto.from(staffRepository.save(staff)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!staffRepository.existsById(id)) return ResponseEntity.notFound().build();
        staffRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Staff deleted"));
    }

    private void applyFields(Staff staff, StaffRequest req) {
        staff.setName(req.getName());
        staff.setRole(req.getRole());
        staff.setProfileImage(req.getProfileImage());
        staff.setBio(req.getBio());
        if (req.getSortOrder() != null) staff.setSortOrder(req.getSortOrder());
    }
}
