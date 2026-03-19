package com.apollofc.dto;

import com.apollofc.entity.Notice;
import com.apollofc.entity.NoticeCategory;
import java.time.LocalDateTime;

public class NoticeDto {

    private Long id;
    private String title;
    private String content;
    private NoticeCategory category;
    private Boolean isPinned;
    private Integer viewCount;
    private String authorName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static NoticeDto from(Notice notice) {
        NoticeDto dto = new NoticeDto();
        dto.id = notice.getId();
        dto.title = notice.getTitle();
        dto.content = notice.getContent();
        dto.category = notice.getCategory();
        dto.isPinned = notice.getIsPinned();
        dto.viewCount = notice.getViewCount();
        dto.authorName = notice.getAuthor().getName();
        dto.createdAt = notice.getCreatedAt();
        dto.updatedAt = notice.getUpdatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getContent() { return content; }
    public NoticeCategory getCategory() { return category; }
    public Boolean getIsPinned() { return isPinned; }
    public Integer getViewCount() { return viewCount; }
    public String getAuthorName() { return authorName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
