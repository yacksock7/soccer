package com.apollofc.controller.admin;

import com.apollofc.dto.TeamInfoDto;
import com.apollofc.dto.TeamInfoRequest;
import com.apollofc.entity.TeamInfo;
import com.apollofc.repository.TeamInfoRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/team")
public class AdminTeamController {

    private final TeamInfoRepository teamInfoRepository;

    public AdminTeamController(TeamInfoRepository teamInfoRepository) {
        this.teamInfoRepository = teamInfoRepository;
    }

    @PutMapping
    public ResponseEntity<?> update(@Valid @RequestBody TeamInfoRequest request) {
        TeamInfo info = teamInfoRepository.findById(1L).orElse(null);
        if (info == null) return ResponseEntity.notFound().build();

        info.setTeamName(request.getTeamName());
        info.setSlogan(request.getSlogan());
        info.setFoundedYear(request.getFoundedYear());
        info.setDescription(request.getDescription());
        info.setLogoUrl(request.getLogoUrl());
        info.setHomeGround(request.getHomeGround());
        info.setContactEmail(request.getContactEmail());
        info.setSnsLinks(request.getSnsLinks());

        return ResponseEntity.ok(TeamInfoDto.from(teamInfoRepository.save(info)));
    }
}
