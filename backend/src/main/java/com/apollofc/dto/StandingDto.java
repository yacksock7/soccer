package com.apollofc.dto;

import com.apollofc.entity.Standing;

public class StandingDto {

    private Long id;
    private String season;
    private String leagueName;
    private String teamName;
    private Integer played;
    private Integer won;
    private Integer drawn;
    private Integer lost;
    private Integer goalsFor;
    private Integer goalsAgainst;
    private Integer points;
    private Integer rank;
    private Boolean isOurTeam;

    public static StandingDto from(Standing standing) {
        StandingDto dto = new StandingDto();
        dto.id = standing.getId();
        dto.season = standing.getSeason();
        dto.leagueName = standing.getLeagueName();
        dto.teamName = standing.getTeamName();
        dto.played = standing.getPlayed();
        dto.won = standing.getWon();
        dto.drawn = standing.getDrawn();
        dto.lost = standing.getLost();
        dto.goalsFor = standing.getGoalsFor();
        dto.goalsAgainst = standing.getGoalsAgainst();
        dto.points = standing.getPoints();
        dto.rank = standing.getRank();
        dto.isOurTeam = standing.getIsOurTeam();
        return dto;
    }

    public Long getId() { return id; }
    public String getSeason() { return season; }
    public String getLeagueName() { return leagueName; }
    public String getTeamName() { return teamName; }
    public Integer getPlayed() { return played; }
    public Integer getWon() { return won; }
    public Integer getDrawn() { return drawn; }
    public Integer getLost() { return lost; }
    public Integer getGoalsFor() { return goalsFor; }
    public Integer getGoalsAgainst() { return goalsAgainst; }
    public Integer getPoints() { return points; }
    public Integer getRank() { return rank; }
    public Boolean getIsOurTeam() { return isOurTeam; }
}
