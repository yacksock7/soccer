package com.apollofc.service;

import com.apollofc.dto.StandingDto;
import com.apollofc.repository.StandingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class StandingService {

    private final StandingRepository standingRepository;

    public StandingService(StandingRepository standingRepository) {
        this.standingRepository = standingRepository;
    }

    public List<StandingDto> getStandings(String season) {
        return standingRepository.findBySeasonOrderByRankAsc(season)
                .stream().map(StandingDto::from).toList();
    }
}
