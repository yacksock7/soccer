package com.apollofc.dto;

import com.apollofc.entity.Gallery;
import com.apollofc.entity.GalleryCategory;
import java.time.LocalDateTime;

public class GalleryDto {

    private Long id;
    private String title;
    private String description;
    private GalleryCategory category;
    private String thumbnailUrl;
    private int imageCount;
    private LocalDateTime createdAt;

    public static GalleryDto from(Gallery gallery) {
        GalleryDto dto = new GalleryDto();
        dto.id = gallery.getId();
        dto.title = gallery.getTitle();
        dto.description = gallery.getDescription();
        dto.category = gallery.getCategory();
        dto.thumbnailUrl = gallery.getThumbnailImage() != null
                ? gallery.getThumbnailImage().getImageUrl()
                : (!gallery.getImages().isEmpty() ? gallery.getImages().get(0).getImageUrl() : null);
        dto.imageCount = gallery.getImages().size();
        dto.createdAt = gallery.getCreatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public GalleryCategory getCategory() { return category; }
    public String getThumbnailUrl() { return thumbnailUrl; }
    public int getImageCount() { return imageCount; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
