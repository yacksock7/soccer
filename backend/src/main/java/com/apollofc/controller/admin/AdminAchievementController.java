package com.apollofc.controller.admin;

import com.apollofc.dto.AchievementDto;
import com.apollofc.dto.AchievementRequest;
import com.apollofc.entity.Achievement;
import com.apollofc.repository.AchievementRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/achievements")
public class AdminAchievementController {

    private final AchievementRepository achievementRepository;

    public AdminAchievementController(AchievementRepository achievementRepository) {
        this.achievementRepository = achievementRepository;
    }

    @PostMapping
    public ResponseEntity<AchievementDto> create(@Valid @RequestBody AchievementRequest request) {
        Achievement achievement = new Achievement();
        applyFields(achievement, request);
        return ResponseEntity.ok(AchievementDto.from(achievementRepository.save(achievement)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody AchievementRequest request) {
        Achievement achievement = achievementRepository.findById(id).orElse(null);
        if (achievement == null) return ResponseEntity.notFound().build();
        applyFields(achievement, request);
        return ResponseEntity.ok(AchievementDto.from(achievementRepository.save(achievement)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!achievementRepository.existsById(id)) return ResponseEntity.notFound().build();
        achievementRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Achievement deleted"));
    }

    private void applyFields(Achievement a, AchievementRequest req) {
        a.setTitle(req.getTitle());
        a.setDescription(req.getDescription());
        a.setAchievedDate(req.getAchievedDate());
    }
}
