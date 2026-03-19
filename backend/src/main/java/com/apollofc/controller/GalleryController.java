package com.apollofc.controller;

import com.apollofc.dto.GalleryDetailDto;
import com.apollofc.dto.GalleryDto;
import com.apollofc.dto.PageResponse;
import com.apollofc.entity.GalleryCategory;
import com.apollofc.service.GalleryService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/gallery")
public class GalleryController {

    private final GalleryService galleryService;

    public GalleryController(GalleryService galleryService) {
        this.galleryService = galleryService;
    }

    @GetMapping
    public ResponseEntity<PageResponse<GalleryDto>> getGalleries(
            @RequestParam(required = false) GalleryCategory category,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(galleryService.getGalleries(category, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<GalleryDetailDto> getGallery(@PathVariable Long id) {
        return ResponseEntity.ok(galleryService.getGallery(id));
    }
}
