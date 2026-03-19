package com.apollofc.dto;

import com.apollofc.entity.Match;
import com.apollofc.entity.MatchResult;
import com.apollofc.entity.MatchType;
import java.time.LocalDateTime;
import java.util.List;

public class MatchDetailDto {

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
    private List<MatchPlayerDto> players;

    public static MatchDetailDto from(Match match, List<MatchPlayerDto> players) {
        MatchDetailDto dto = new MatchDetailDto();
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
        dto.players = players;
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
    public List<MatchPlayerDto> getPlayers() { return players; }
}
