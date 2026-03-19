package com.apollofc.controller.admin;

import com.apollofc.dto.StandingDto;
import com.apollofc.dto.StandingRequest;
import com.apollofc.entity.Standing;
import com.apollofc.repository.StandingRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/standings")
public class AdminStandingController {

    private final StandingRepository standingRepository;

    public AdminStandingController(StandingRepository standingRepository) {
        this.standingRepository = standingRepository;
    }

    @PostMapping
    public ResponseEntity<List<StandingDto>> createOrUpdate(@Valid @RequestBody List<StandingRequest> requests) {
        List<Standing> standings = requests.stream().map(req -> {
            Standing s = new Standing();
            s.setSeason(req.getSeason());
            s.setLeagueName(req.getLeagueName());
            s.setTeamName(req.getTeamName());
            s.setPlayed(req.getPlayed());
            s.setWon(req.getWon());
            s.setDrawn(req.getDrawn());
            s.setLost(req.getLost());
            s.setGoalsFor(req.getGoalsFor());
            s.setGoalsAgainst(req.getGoalsAgainst());
            s.setPoints(req.getPoints());
            s.setRank(req.getRank());
            if (req.getIsOurTeam() != null) s.setIsOurTeam(req.getIsOurTeam());
            return s;
        }).toList();

        List<Standing> saved = standingRepository.saveAll(standings);
        return ResponseEntity.ok(saved.stream().map(StandingDto::from).toList());
    }
}
