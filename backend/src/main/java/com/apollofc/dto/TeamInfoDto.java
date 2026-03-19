package com.apollofc.dto;

import com.apollofc.entity.TeamInfo;

public class TeamInfoDto {

    private Long id;
    private String teamName;
    private String slogan;
    private Integer foundedYear;
    private String description;
    private String logoUrl;
    private String homeGround;
    private String contactEmail;
    private String snsLinks;

    public static TeamInfoDto from(TeamInfo info) {
        TeamInfoDto dto = new TeamInfoDto();
        dto.id = info.getId();
        dto.teamName = info.getTeamName();
        dto.slogan = info.getSlogan();
        dto.foundedYear = info.getFoundedYear();
        dto.description = info.getDescription();
        dto.logoUrl = info.getLogoUrl();
        dto.homeGround = info.getHomeGround();
        dto.contactEmail = info.getContactEmail();
        dto.snsLinks = info.getSnsLinks();
        return dto;
    }

    public Long getId() { return id; }
    public String getTeamName() { return teamName; }
    public String getSlogan() { return slogan; }
    public Integer getFoundedYear() { return foundedYear; }
    public String getDescription() { return description; }
    public String getLogoUrl() { return logoUrl; }
    public String getHomeGround() { return homeGround; }
    public String getContactEmail() { return contactEmail; }
    public String getSnsLinks() { return snsLinks; }
}
