package com.apollofc.controller.admin;

import com.apollofc.dto.GalleryDetailDto;
import com.apollofc.dto.GalleryImageDto;
import com.apollofc.dto.GalleryRequest;
import com.apollofc.entity.Gallery;
import com.apollofc.entity.GalleryImage;
import com.apollofc.entity.Match;
import com.apollofc.repository.GalleryImageRepository;
import com.apollofc.repository.GalleryRepository;
import com.apollofc.repository.MatchRepository;
import com.apollofc.service.FileStorageService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/gallery")
public class AdminGalleryController {

    private final GalleryRepository galleryRepository;
    private final GalleryImageRepository galleryImageRepository;
    private final MatchRepository matchRepository;
    private final FileStorageService fileStorageService;

    public AdminGalleryController(GalleryRepository galleryRepository,
                                  GalleryImageRepository galleryImageRepository,
                                  MatchRepository matchRepository,
                                  FileStorageService fileStorageService) {
        this.galleryRepository = galleryRepository;
        this.galleryImageRepository = galleryImageRepository;
        this.matchRepository = matchRepository;
        this.fileStorageService = fileStorageService;
    }

    @PostMapping
    public ResponseEntity<GalleryDetailDto> create(@Valid @RequestBody GalleryRequest request) {
        Gallery gallery = new Gallery();
        applyFields(gallery, request);
        return ResponseEntity.ok(GalleryDetailDto.from(galleryRepository.save(gallery)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody GalleryRequest request) {
        Gallery gallery = galleryRepository.findById(id).orElse(null);
        if (gallery == null) return ResponseEntity.notFound().build();
        applyFields(gallery, request);
        return ResponseEntity.ok(GalleryDetailDto.from(galleryRepository.save(gallery)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Gallery gallery = galleryRepository.findById(id).orElse(null);
        if (gallery == null) return ResponseEntity.notFound().build();

        // Delete image files from disk
        for (GalleryImage image : gallery.getImages()) {
            try {
                fileStorageService.delete(image.getImageUrl());
            } catch (IOException ignored) {}
        }

        galleryRepository.delete(gallery);
        return ResponseEntity.ok(Map.of("message", "Gallery deleted"));
    }

    @PostMapping("/{id}/photos")
    public ResponseEntity<?> uploadPhotos(@PathVariable Long id,
                                          @RequestParam("files") MultipartFile[] files) throws IOException {
        Gallery gallery = galleryRepository.findById(id).orElse(null);
        if (gallery == null) return ResponseEntity.notFound().build();

        int currentMaxOrder = gallery.getImages().stream()
                .mapToInt(GalleryImage::getSortOrder).max().orElse(0);

        List<GalleryImageDto> uploaded = new ArrayList<>();
        for (MultipartFile file : files) {
            Map<String, String> result = fileStorageService.store(file);
            GalleryImage image = new GalleryImage();
            image.setGallery(gallery);
            image.setImageUrl(result.get("url"));
            image.setSortOrder(++currentMaxOrder);
            galleryImageRepository.save(image);
            uploaded.add(GalleryImageDto.from(image));
        }

        return ResponseEntity.ok(uploaded);
    }

    @DeleteMapping("/{id}/photos/{photoId}")
    public ResponseEntity<?> deletePhoto(@PathVariable Long id, @PathVariable Long photoId) {
        GalleryImage image = galleryImageRepository.findById(photoId).orElse(null);
        if (image == null || !image.getGallery().getId().equals(id)) {
            return ResponseEntity.notFound().build();
        }

        try {
            fileStorageService.delete(image.getImageUrl());
        } catch (IOException ignored) {}

        galleryImageRepository.delete(image);
        return ResponseEntity.ok(Map.of("message", "Photo deleted"));
    }

    private void applyFields(Gallery gallery, GalleryRequest req) {
        gallery.setTitle(req.getTitle());
        gallery.setDescription(req.getDescription());
        gallery.setCategory(req.getCategory());
        if (req.getMatchId() != null) {
            Match match = matchRepository.findById(req.getMatchId()).orElse(null);
            gallery.setMatch(match);
        } else {
            gallery.setMatch(null);
        }
    }
}
