package com.apollofc.dto;

import com.apollofc.entity.Staff;

public class StaffDto {

    private Long id;
    private String name;
    private String role;
    private String profileImage;
    private String bio;
    private Integer sortOrder;

    public static StaffDto from(Staff staff) {
        StaffDto dto = new StaffDto();
        dto.id = staff.getId();
        dto.name = staff.getName();
        dto.role = staff.getRole();
        dto.profileImage = staff.getProfileImage();
        dto.bio = staff.getBio();
        dto.sortOrder = staff.getSortOrder();
        return dto;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getRole() { return role; }
    public String getProfileImage() { return profileImage; }
    public String getBio() { return bio; }
    public Integer getSortOrder() { return sortOrder; }
}
