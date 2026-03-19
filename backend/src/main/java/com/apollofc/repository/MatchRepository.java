package com.apollofc.repository;

import com.apollofc.entity.Match;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;

public interface MatchRepository extends JpaRepository<Match, Long> {
    Page<Match> findByMatchDateAfter(LocalDateTime date, Pageable pageable);
    Page<Match> findByMatchDateBefore(LocalDateTime date, Pageable pageable);
}
