package com.apollofc.controller;

import com.apollofc.dto.MatchDetailDto;
import com.apollofc.dto.MatchDto;
import com.apollofc.dto.PageResponse;
import com.apollofc.service.MatchService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchService matchService;

    public MatchController(MatchService matchService) {
        this.matchService = matchService;
    }

    @GetMapping
    public ResponseEntity<PageResponse<MatchDto>> getMatches(
            @RequestParam(required = false) String filter,
            @PageableDefault(size = 10, sort = "matchDate", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(matchService.getMatches(filter, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MatchDetailDto> getMatch(@PathVariable Long id) {
        return ResponseEntity.ok(matchService.getMatch(id));
    }
}
