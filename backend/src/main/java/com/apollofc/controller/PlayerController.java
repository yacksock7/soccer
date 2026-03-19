package com.apollofc.controller;

import com.apollofc.dto.PageResponse;
import com.apollofc.dto.PlayerDto;
import com.apollofc.entity.Position;
import com.apollofc.service.PlayerService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerService playerService;

    public PlayerController(PlayerService playerService) {
        this.playerService = playerService;
    }

    @GetMapping
    public ResponseEntity<PageResponse<PlayerDto>> getPlayers(
            @RequestParam(required = false) Position position,
            @PageableDefault(size = 20, sort = "backNumber", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(playerService.getPlayers(position, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlayerDto> getPlayer(@PathVariable Long id) {
        return ResponseEntity.ok(playerService.getPlayer(id));
    }
}
