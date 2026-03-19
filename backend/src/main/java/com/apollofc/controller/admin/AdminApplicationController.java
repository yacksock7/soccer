package com.apollofc.controller.admin;

import com.apollofc.dto.ApplicationDto;
import com.apollofc.dto.ApplicationStatusRequest;
import com.apollofc.dto.PageResponse;
import com.apollofc.entity.Application;
import com.apollofc.entity.ApplicationStatus;
import com.apollofc.repository.ApplicationRepository;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/applications")
public class AdminApplicationController {

    private final ApplicationRepository applicationRepository;

    public AdminApplicationController(ApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    @GetMapping
    public ResponseEntity<PageResponse<ApplicationDto>> list(
            @RequestParam(required = false) ApplicationStatus status,
            Pageable pageable) {
        Page<Application> page = (status != null)
                ? applicationRepository.findByStatus(status, pageable)
                : applicationRepository.findAll(pageable);
        return ResponseEntity.ok(PageResponse.from(page, ApplicationDto::from));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> detail(@PathVariable Long id) {
        Application app = applicationRepository.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ApplicationDto.from(app));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                          @Valid @RequestBody ApplicationStatusRequest request) {
        Application app = applicationRepository.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        app.setStatus(request.getStatus());
        return ResponseEntity.ok(ApplicationDto.from(applicationRepository.save(app)));
    }
}
