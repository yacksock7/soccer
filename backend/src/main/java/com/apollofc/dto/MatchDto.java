package com.apollofc.dto;

import com.apollofc.entity.Match;
import com.apollofc.entity.MatchResult;
import com.apollofc.entity.MatchType;
import java.time.LocalDateTime;

public class MatchDto {

    private Long id;
    private String opponent;
    private LocalDateTime matchDate;
    private String location;
    private Integer homeScore;
    private Integer awayScore;
    private MatchResult result;
    private MatchType matchType;
    private String summary;
    private String thumbnail;

    public static MatchDto from(Match match) {
        MatchDto dto = new MatchDto();
        dto.id = match.getId();
        dto.opponent = match.getOpponent();
        dto.matchDate = match.getMatchDate();
        dto.location = match.getLocation();
        dto.homeScore = match.getHomeScore();
        dto.awayScore = match.getAwayScore();
        dto.result = match.getResult();
        dto.matchType = match.getMatchType();
        dto.summary = match.getSummary();
        dto.thumbnail = match.getThumbnail();
        return dto;
    }

    public Long getId() { return id; }
    public String getOpponent() { return opponent; }
    public LocalDateTime getMatchDate() { return matchDate; }
    public String getLocation() { return location; }
    public Integer getHomeScore() { return homeScore; }
    public Integer getAwayScore() { return awayScore; }
    public MatchResult getResult() { return result; }
    public MatchType getMatchType() { return matchType; }
    public String getSummary() { return summary; }
    public String getThumbnail() { return thumbnail; }
}
