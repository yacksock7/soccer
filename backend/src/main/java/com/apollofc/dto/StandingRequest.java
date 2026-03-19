package com.apollofc.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class StandingRequest {

    @NotBlank @Size(max = 20)
    private String season;

    @NotBlank @Size(max = 100)
    private String leagueName;

    @NotBlank @Size(max = 100)
    private String teamName;

    @NotNull private Integer played;
    @NotNull private Integer won;
    @NotNull private Integer drawn;
    @NotNull private Integer lost;
    @NotNull private Integer goalsFor;
    @NotNull private Integer goalsAgainst;
    @NotNull private Integer points;
    private Integer rank;
    private Boolean isOurTeam;

    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }
    public String getLeagueName() { return leagueName; }
    public void setLeagueName(String leagueName) { this.leagueName = leagueName; }
    public String getTeamName() { return teamName; }
    public void setTeamName(String teamName) { this.teamName = teamName; }
    public Integer getPlayed() { return played; }
    public void setPlayed(Integer played) { this.played = played; }
    public Integer getWon() { return won; }
    public void setWon(Integer won) { this.won = won; }
    public Integer getDrawn() { return drawn; }
    public void setDrawn(Integer drawn) { this.drawn = drawn; }
    public Integer getLost() { return lost; }
    public void setLost(Integer lost) { this.lost = lost; }
    public Integer getGoalsFor() { return goalsFor; }
    public void setGoalsFor(Integer goalsFor) { this.goalsFor = goalsFor; }
    public Integer getGoalsAgainst() { return goalsAgainst; }
    public void setGoalsAgainst(Integer goalsAgainst) { this.goalsAgainst = goalsAgainst; }
    public Integer getPoints() { return points; }
    public void setPoints(Integer points) { this.points = points; }
    public Integer getRank() { return rank; }
    public void setRank(Integer rank) { this.rank = rank; }
    public Boolean getIsOurTeam() { return isOurTeam; }
    public void setIsOurTeam(Boolean isOurTeam) { this.isOurTeam = isOurTeam; }
}
