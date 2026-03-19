package com.apollofc.dto;

import com.apollofc.entity.Player;
import com.apollofc.entity.Position;
import java.time.LocalDate;

public class PlayerDto {

    private Long id;
    private String name;
    private Integer backNumber;
    private Position position;
    private String profileImage;
    private LocalDate birthDate;
    private Integer height;
    private Integer weight;
    private String bio;
    private Boolean isActive;
    private LocalDate joinedAt;

    public static PlayerDto from(Player player) {
        PlayerDto dto = new PlayerDto();
        dto.id = player.getId();
        dto.name = player.getName();
        dto.backNumber = player.getBackNumber();
        dto.position = player.getPosition();
        dto.profileImage = player.getProfileImage();
        dto.birthDate = player.getBirthDate();
        dto.height = player.getHeight();
        dto.weight = player.getWeight();
        dto.bio = player.getBio();
        dto.isActive = player.getIsActive();
        dto.joinedAt = player.getJoinedAt();
        return dto;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public Integer getBackNumber() { return backNumber; }
    public Position getPosition() { return position; }
    public String getProfileImage() { return profileImage; }
    public LocalDate getBirthDate() { return birthDate; }
    public Integer getHeight() { return height; }
    public Integer getWeight() { return weight; }
    public String getBio() { return bio; }
    public Boolean getIsActive() { return isActive; }
    public LocalDate getJoinedAt() { return joinedAt; }
}
