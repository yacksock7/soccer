package com.apollofc.service;

import com.apollofc.dto.GalleryDetailDto;
import com.apollofc.dto.GalleryDto;
import com.apollofc.dto.PageResponse;
import com.apollofc.entity.Gallery;
import com.apollofc.entity.GalleryCategory;
import com.apollofc.repository.GalleryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class GalleryService {

    private final GalleryRepository galleryRepository;

    public GalleryService(GalleryRepository galleryRepository) {
        this.galleryRepository = galleryRepository;
    }

    public PageResponse<GalleryDto> getGalleries(GalleryCategory category, Pageable pageable) {
        Page<Gallery> page;
        if (category != null) {
            page = galleryRepository.findByCategory(category, pageable);
        } else {
            page = galleryRepository.findAll(pageable);
        }
        return PageResponse.from(page, GalleryDto::from);
    }

    public GalleryDetailDto getGallery(Long id) {
        Gallery gallery = galleryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Gallery not found"));
        return GalleryDetailDto.from(gallery);
    }
}
