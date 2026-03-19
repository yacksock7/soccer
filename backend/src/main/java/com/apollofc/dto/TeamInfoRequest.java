package com.apollofc.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class TeamInfoRequest {

    @NotBlank @Size(max = 100)
    private String teamName;

    @Size(max = 200)
    private String slogan;

    private Integer foundedYear;
    private String description;
    private String logoUrl;

    @Size(max = 200)
    private String homeGround;

    @Size(max = 100)
    private String contactEmail;

    private String snsLinks;

    public String getTeamName() { return teamName; }
    public void setTeamName(String teamName) { this.teamName = teamName; }
    public String getSlogan() { return slogan; }
    public void setSlogan(String slogan) { this.slogan = slogan; }
    public Integer getFoundedYear() { return foundedYear; }
    public void setFoundedYear(Integer foundedYear) { this.foundedYear = foundedYear; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
    public String getHomeGround() { return homeGround; }
    public void setHomeGround(String homeGround) { this.homeGround = homeGround; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public String getSnsLinks() { return snsLinks; }
    public void setSnsLinks(String snsLinks) { this.snsLinks = snsLinks; }
}
