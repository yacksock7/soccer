package com.apollofc.repository;

import com.apollofc.entity.Player;
import com.apollofc.entity.Position;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerRepository extends JpaRepository<Player, Long> {
    Page<Player> findByPosition(Position position, Pageable pageable);
    Page<Player> findByIsActiveTrue(Pageable pageable);
    Page<Player> findByPositionAndIsActiveTrue(Position position, Pageable pageable);
}
