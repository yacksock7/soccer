package com.apollofc.service;

import com.apollofc.dto.TeamInfoDto;
import com.apollofc.entity.TeamInfo;
import com.apollofc.repository.TeamInfoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TeamInfoService {

    private final TeamInfoRepository teamInfoRepository;

    public TeamInfoService(TeamInfoRepository teamInfoRepository) {
        this.teamInfoRepository = teamInfoRepository;
    }

    public TeamInfoDto getTeamInfo() {
        TeamInfo info = teamInfoRepository.findById(1L)
                .orElseThrow(() -> new RuntimeException("Team info not found"));
        return TeamInfoDto.from(info);
    }
}
