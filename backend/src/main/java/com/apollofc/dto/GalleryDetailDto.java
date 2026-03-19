package com.apollofc.dto;

import com.apollofc.entity.Gallery;
import com.apollofc.entity.GalleryCategory;
import java.time.LocalDateTime;
import java.util.List;

public class GalleryDetailDto {

    private Long id;
    private String title;
    private String description;
    private GalleryCategory category;
    private Long matchId;
    private List<GalleryImageDto> images;
    private LocalDateTime createdAt;

    public static GalleryDetailDto from(Gallery gallery) {
        GalleryDetailDto dto = new GalleryDetailDto();
        dto.id = gallery.getId();
        dto.title = gallery.getTitle();
        dto.description = gallery.getDescription();
        dto.category = gallery.getCategory();
        dto.matchId = gallery.getMatch() != null ? gallery.getMatch().getId() : null;
        dto.images = gallery.getImages().stream().map(GalleryImageDto::from).toList();
        dto.createdAt = gallery.getCreatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public GalleryCategory getCategory() { return category; }
    public Long getMatchId() { return matchId; }
    public List<GalleryImageDto> getImages() { return images; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
