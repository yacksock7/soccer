package com.apollofc.controller;

import com.apollofc.dto.StandingDto;
import com.apollofc.service.StandingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/standings")
public class StandingController {

    private final StandingService standingService;

    public StandingController(StandingService standingService) {
        this.standingService = standingService;
    }

    @GetMapping
    public ResponseEntity<List<StandingDto>> getStandings(@RequestParam String season) {
        return ResponseEntity.ok(standingService.getStandings(season));
    }
}
