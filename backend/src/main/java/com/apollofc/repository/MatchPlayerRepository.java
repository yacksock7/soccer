package com.apollofc.repository;

import com.apollofc.entity.MatchPlayer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MatchPlayerRepository extends JpaRepository<MatchPlayer, Long> {
    List<MatchPlayer> findByMatchId(Long matchId);
}
