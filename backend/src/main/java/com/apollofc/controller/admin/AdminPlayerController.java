package com.apollofc.controller.admin;

import com.apollofc.dto.PlayerDto;
import com.apollofc.dto.PlayerRequest;
import com.apollofc.entity.Player;
import com.apollofc.repository.PlayerRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/players")
public class AdminPlayerController {

    private final PlayerRepository playerRepository;

    public AdminPlayerController(PlayerRepository playerRepository) {
        this.playerRepository = playerRepository;
    }

    @PostMapping
    public ResponseEntity<PlayerDto> create(@Valid @RequestBody PlayerRequest request) {
        Player player = new Player();
        applyFields(player, request);
        if (player.getIsActive() == null) player.setIsActive(true);
        Player saved = playerRepository.save(player);
        return ResponseEntity.ok(PlayerDto.from(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody PlayerRequest request) {
        Player player = playerRepository.findById(id).orElse(null);
        if (player == null) return ResponseEntity.notFound().build();
        applyFields(player, request);
        Player saved = playerRepository.save(player);
        return ResponseEntity.ok(PlayerDto.from(saved));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!playerRepository.existsById(id)) return ResponseEntity.notFound().build();
        playerRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Player deleted"));
    }

    private void applyFields(Player player, PlayerRequest req) {
        player.setName(req.getName());
        player.setBackNumber(req.getBackNumber());
        player.setPosition(req.getPosition());
        player.setProfileImage(req.getProfileImage());
        player.setBirthDate(req.getBirthDate());
        player.setHeight(req.getHeight());
        player.setWeight(req.getWeight());
        player.setBio(req.getBio());
        if (req.getIsActive() != null) player.setIsActive(req.getIsActive());
        player.setJoinedAt(req.getJoinedAt());
    }
}
