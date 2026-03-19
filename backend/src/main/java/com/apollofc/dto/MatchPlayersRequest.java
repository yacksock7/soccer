package com.apollofc.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class MatchPlayersRequest {

    @NotNull
    @Valid
    private List<MatchPlayerEntry> players;

    public List<MatchPlayerEntry> getPlayers() { return players; }
    public void setPlayers(List<MatchPlayerEntry> players) { this.players = players; }

    public static class MatchPlayerEntry {

        @NotNull
        private Long playerId;

        private Integer goals = 0;
        private Integer assists = 0;
        private Boolean isStarter = false;

        public Long getPlayerId() { return playerId; }
        public void setPlayerId(Long playerId) { this.playerId = playerId; }
        public Integer getGoals() { return goals; }
        public void setGoals(Integer goals) { this.goals = goals; }
        public Integer getAssists() { return assists; }
        public void setAssists(Integer assists) { this.assists = assists; }
        public Boolean getIsStarter() { return isStarter; }
        public void setIsStarter(Boolean isStarter) { this.isStarter = isStarter; }
    }
}
