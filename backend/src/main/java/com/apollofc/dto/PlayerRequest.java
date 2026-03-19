package com.apollofc.dto;

import com.apollofc.entity.Position;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class PlayerRequest {

    @NotBlank @Size(max = 50)
    private String name;

    private Integer backNumber;

    @NotNull
    private Position position;

    private String profileImage;
    private LocalDate birthDate;
    private Integer height;
    private Integer weight;
    private String bio;
    private Boolean isActive;
    private LocalDate joinedAt;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Integer getBackNumber() { return backNumber; }
    public void setBackNumber(Integer backNumber) { this.backNumber = backNumber; }
    public Position getPosition() { return position; }
    public void setPosition(Position position) { this.position = position; }
    public String getProfileImage() { return profileImage; }
    public void setProfileImage(String profileImage) { this.profileImage = profileImage; }
    public LocalDate getBirthDate() { return birthDate; }
    public void setBirthDate(LocalDate birthDate) { this.birthDate = birthDate; }
    public Integer getHeight() { return height; }
    public void setHeight(Integer height) { this.height = height; }
    public Integer getWeight() { return weight; }
    public void setWeight(Integer weight) { this.weight = weight; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public LocalDate getJoinedAt() { return joinedAt; }
    public void setJoinedAt(LocalDate joinedAt) { this.joinedAt = joinedAt; }
}
