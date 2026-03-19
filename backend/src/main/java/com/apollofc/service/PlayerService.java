package com.apollofc.service;

import com.apollofc.dto.PageResponse;
import com.apollofc.dto.PlayerDto;
import com.apollofc.entity.Player;
import com.apollofc.entity.Position;
import com.apollofc.repository.PlayerRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PlayerService {

    private final PlayerRepository playerRepository;

    public PlayerService(PlayerRepository playerRepository) {
        this.playerRepository = playerRepository;
    }

    public PageResponse<PlayerDto> getPlayers(Position position, Pageable pageable) {
        Page<Player> page;
        if (position != null) {
            page = playerRepository.findByPositionAndIsActiveTrue(position, pageable);
        } else {
            page = playerRepository.findByIsActiveTrue(pageable);
        }
        return PageResponse.from(page, PlayerDto::from);
    }

    public PlayerDto getPlayer(Long id) {
        Player player = playerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Player not found"));
        return PlayerDto.from(player);
    }
}
