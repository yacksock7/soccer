package com.apollofc.dto;

import com.apollofc.entity.Achievement;
import java.time.LocalDate;

public class AchievementDto {

    private Long id;
    private String title;
    private String description;
    private LocalDate achievedDate;

    public static AchievementDto from(Achievement achievement) {
        AchievementDto dto = new AchievementDto();
        dto.id = achievement.getId();
        dto.title = achievement.getTitle();
        dto.description = achievement.getDescription();
        dto.achievedDate = achievement.getAchievedDate();
        return dto;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public LocalDate getAchievedDate() { return achievedDate; }
}
