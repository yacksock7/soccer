package com.apollofc.service;

import com.apollofc.dto.*;
import com.apollofc.entity.Match;
import com.apollofc.repository.MatchPlayerRepository;
import com.apollofc.repository.MatchRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class MatchService {

    private final MatchRepository matchRepository;
    private final MatchPlayerRepository matchPlayerRepository;

    public MatchService(MatchRepository matchRepository, MatchPlayerRepository matchPlayerRepository) {
        this.matchRepository = matchRepository;
        this.matchPlayerRepository = matchPlayerRepository;
    }

    public PageResponse<MatchDto> getMatches(String filter, Pageable pageable) {
        Page<Match> page;
        LocalDateTime now = LocalDateTime.now();
        if ("upcoming".equals(filter)) {
            page = matchRepository.findByMatchDateAfter(now, pageable);
        } else if ("past".equals(filter)) {
            page = matchRepository.findByMatchDateBefore(now, pageable);
        } else {
            page = matchRepository.findAll(pageable);
        }
        return PageResponse.from(page, MatchDto::from);
    }

    public MatchDetailDto getMatch(Long id) {
        Match match = matchRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Match not found"));
        List<MatchPlayerDto> players = matchPlayerRepository.findByMatchId(id)
                .stream().map(MatchPlayerDto::from).toList();
        return MatchDetailDto.from(match, players);
    }
}
