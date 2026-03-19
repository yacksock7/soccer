package com.apollofc.controller.admin;

import com.apollofc.dto.NoticeDto;
import com.apollofc.dto.NoticeRequest;
import com.apollofc.entity.Admin;
import com.apollofc.entity.Notice;
import com.apollofc.repository.AdminRepository;
import com.apollofc.repository.NoticeRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/notices")
public class AdminNoticeController {

    private final NoticeRepository noticeRepository;
    private final AdminRepository adminRepository;

    public AdminNoticeController(NoticeRepository noticeRepository, AdminRepository adminRepository) {
        this.noticeRepository = noticeRepository;
        this.adminRepository = adminRepository;
    }

    @PostMapping
    public ResponseEntity<?> create(@AuthenticationPrincipal String username,
                                    @Valid @RequestBody NoticeRequest request) {
        Admin author = adminRepository.findByUsername(username).orElse(null);
        if (author == null) return ResponseEntity.status(401).body(Map.of("error", "Admin not found"));

        Notice notice = new Notice();
        applyFields(notice, request);
        notice.setAuthor(author);
        return ResponseEntity.ok(NoticeDto.from(noticeRepository.save(notice)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody NoticeRequest request) {
        Notice notice = noticeRepository.findById(id).orElse(null);
        if (notice == null) return ResponseEntity.notFound().build();
        applyFields(notice, request);
        return ResponseEntity.ok(NoticeDto.from(noticeRepository.save(notice)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!noticeRepository.existsById(id)) return ResponseEntity.notFound().build();
        noticeRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Notice deleted"));
    }

    private void applyFields(Notice notice, NoticeRequest req) {
        notice.setTitle(req.getTitle());
        notice.setContent(req.getContent());
        notice.setCategory(req.getCategory());
        if (req.getIsPinned() != null) notice.setIsPinned(req.getIsPinned());
    }
}
