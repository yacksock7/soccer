package com.apollofc.dto;

import com.apollofc.entity.MatchPlayer;
import com.apollofc.entity.Position;

public class MatchPlayerDto {

    private Long id;
    private Long playerId;
    private String playerName;
    private Integer backNumber;
    private Position position;
    private Integer goals;
    private Integer assists;
    private Boolean isStarter;

    public static MatchPlayerDto from(MatchPlayer mp) {
        MatchPlayerDto dto = new MatchPlayerDto();
        dto.id = mp.getId();
        dto.playerId = mp.getPlayer().getId();
        dto.playerName = mp.getPlayer().getName();
        dto.backNumber = mp.getPlayer().getBackNumber();
        dto.position = mp.getPlayer().getPosition();
        dto.goals = mp.getGoals();
        dto.assists = mp.getAssists();
        dto.isStarter = mp.getIsStarter();
        return dto;
    }

    public Long getId() { return id; }
    public Long getPlayerId() { return playerId; }
    public String getPlayerName() { return playerName; }
    public Integer getBackNumber() { return backNumber; }
    public Position getPosition() { return position; }
    public Integer getGoals() { return goals; }
    public Integer getAssists() { return assists; }
    public Boolean getIsStarter() { return isStarter; }
}
