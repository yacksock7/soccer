package com.apollofc.controller.admin;

import com.apollofc.dto.*;
import com.apollofc.entity.Match;
import com.apollofc.entity.MatchPlayer;
import com.apollofc.entity.Player;
import com.apollofc.repository.MatchPlayerRepository;
import com.apollofc.repository.MatchRepository;
import com.apollofc.repository.PlayerRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/matches")
public class AdminMatchController {

    private final MatchRepository matchRepository;
    private final MatchPlayerRepository matchPlayerRepository;
    private final PlayerRepository playerRepository;

    public AdminMatchController(MatchRepository matchRepository,
                                MatchPlayerRepository matchPlayerRepository,
                                PlayerRepository playerRepository) {
        this.matchRepository = matchRepository;
        this.matchPlayerRepository = matchPlayerRepository;
        this.playerRepository = playerRepository;
    }

    @PostMapping
    public ResponseEntity<MatchDto> create(@Valid @RequestBody MatchRequest request) {
        Match match = new Match();
        applyFields(match, request);
        return ResponseEntity.ok(MatchDto.from(matchRepository.save(match)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody MatchRequest request) {
        Match match = matchRepository.findById(id).orElse(null);
        if (match == null) return ResponseEntity.notFound().build();
        applyFields(match, request);
        return ResponseEntity.ok(MatchDto.from(matchRepository.save(match)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!matchRepository.existsById(id)) return ResponseEntity.notFound().build();
        matchRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Match deleted"));
    }

    @PostMapping("/{id}/players")
    public ResponseEntity<?> setMatchPlayers(@PathVariable Long id,
                                             @Valid @RequestBody MatchPlayersRequest request) {
        Match match = matchRepository.findById(id).orElse(null);
        if (match == null) return ResponseEntity.notFound().build();

        // Clear existing match players
        match.getMatchPlayers().clear();
        matchRepository.save(match);

        // Add new match players
        List<MatchPlayer> newPlayers = request.getPlayers().stream().map(entry -> {
            Player player = playerRepository.findById(entry.getPlayerId()).orElseThrow(
                    () -> new IllegalArgumentException("Player not found: " + entry.getPlayerId()));
            MatchPlayer mp = new MatchPlayer();
            mp.setMatch(match);
            mp.setPlayer(player);
            mp.setGoals(entry.getGoals() != null ? entry.getGoals() : 0);
            mp.setAssists(entry.getAssists() != null ? entry.getAssists() : 0);
            mp.setIsStarter(entry.getIsStarter() != null ? entry.getIsStarter() : false);
            return mp;
        }).toList();

        match.getMatchPlayers().addAll(newPlayers);
        matchRepository.save(match);

        List<MatchPlayerDto> result = matchPlayerRepository.findByMatchId(id)
                .stream().map(MatchPlayerDto::from).toList();
        return ResponseEntity.ok(result);
    }

    private void applyFields(Match match, MatchRequest req) {
        match.setOpponent(req.getOpponent());
        match.setMatchDate(req.getMatchDate());
        match.setLocation(req.getLocation());
        match.setHomeScore(req.getHomeScore());
        match.setAwayScore(req.getAwayScore());
        match.setResult(req.getResult());
        match.setMatchType(req.getMatchType());
        match.setSummary(req.getSummary());
        match.setThumbnail(req.getThumbnail());
    }
}
