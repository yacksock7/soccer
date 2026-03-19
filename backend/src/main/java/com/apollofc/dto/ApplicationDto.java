package com.apollofc.dto;

import com.apollofc.entity.Application;
import com.apollofc.entity.ApplicationStatus;
import com.apollofc.entity.Position;
import java.time.LocalDateTime;

public class ApplicationDto {

    private Long id;
    private String name;
    private String phone;
    private Position position;
    private String introduction;
    private ApplicationStatus status;
    private LocalDateTime createdAt;

    public static ApplicationDto from(Application app) {
        ApplicationDto dto = new ApplicationDto();
        dto.id = app.getId();
        dto.name = app.getName();
        dto.phone = app.getPhone();
        dto.position = app.getPosition();
        dto.introduction = app.getIntroduction();
        dto.status = app.getStatus();
        dto.createdAt = app.getCreatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getPhone() { return phone; }
    public Position getPosition() { return position; }
    public String getIntroduction() { return introduction; }
    public ApplicationStatus getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
