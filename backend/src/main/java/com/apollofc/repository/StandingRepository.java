package com.apollofc.repository;

import com.apollofc.entity.Standing;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StandingRepository extends JpaRepository<Standing, Long> {
    List<Standing> findBySeasonOrderByRankAsc(String season);
}
