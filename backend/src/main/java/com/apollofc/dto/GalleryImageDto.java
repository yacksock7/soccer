package com.apollofc.dto;

import com.apollofc.entity.GalleryImage;

public class GalleryImageDto {

    private Long id;
    private String imageUrl;
    private Integer sortOrder;

    public static GalleryImageDto from(GalleryImage image) {
        GalleryImageDto dto = new GalleryImageDto();
        dto.id = image.getId();
        dto.imageUrl = image.getImageUrl();
        dto.sortOrder = image.getSortOrder();
        return dto;
    }

    public Long getId() { return id; }
    public String getImageUrl() { return imageUrl; }
    public Integer getSortOrder() { return sortOrder; }
}
