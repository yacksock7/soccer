package com.apollofc.repository;

import com.apollofc.entity.Gallery;
import com.apollofc.entity.GalleryCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GalleryRepository extends JpaRepository<Gallery, Long> {
    Page<Gallery> findByCategory(GalleryCategory category, Pageable pageable);
}
