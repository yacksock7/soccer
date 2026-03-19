package com.apollofc.controller;

import com.apollofc.dto.TeamInfoDto;
import com.apollofc.service.TeamInfoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/team")
public class TeamInfoController {

    private final TeamInfoService teamInfoService;

    public TeamInfoController(TeamInfoService teamInfoService) {
        this.teamInfoService = teamInfoService;
    }

    @GetMapping
    public ResponseEntity<TeamInfoDto> getTeamInfo() {
        return ResponseEntity.ok(teamInfoService.getTeamInfo());
    }
}
