package com.apollofc.service;

import com.apollofc.dto.AchievementDto;
import com.apollofc.repository.AchievementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class AchievementService {

    private final AchievementRepository achievementRepository;

    public AchievementService(AchievementRepository achievementRepository) {
        this.achievementRepository = achievementRepository;
    }

    public List<AchievementDto> getAllAchievements() {
        return achievementRepository.findAllByOrderByAchievedDateDesc()
                .stream().map(AchievementDto::from).toList();
    }
}
