package com.apollofc.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Path UPLOAD_DIR = Paths.get("uploads");
    private static final Path THUMBNAIL_DIR = UPLOAD_DIR.resolve("thumbnails");
    private static final int THUMBNAIL_WIDTH = 400;
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final List<String> ALLOWED_TYPES = List.of(
            "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    public FileStorageService() throws IOException {
        Files.createDirectories(UPLOAD_DIR);
        Files.createDirectories(THUMBNAIL_DIR);
    }

    public Map<String, String> store(MultipartFile file) throws IOException {
        validate(file);

        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf('.'))
                : ".jpg";
        String filename = UUID.randomUUID() + extension;

        Path filePath = UPLOAD_DIR.resolve(filename);
        file.transferTo(filePath.toFile());

        String thumbnailFilename = generateThumbnail(filePath, filename);

        return Map.of(
                "url", "/uploads/" + filename,
                "thumbnailUrl", "/uploads/thumbnails/" + thumbnailFilename
        );
    }

    public void delete(String fileUrl) throws IOException {
        if (fileUrl == null || fileUrl.isBlank()) return;

        String filename = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
        Path filePath = UPLOAD_DIR.resolve(filename);
        Files.deleteIfExists(filePath);

        Path thumbnailPath = THUMBNAIL_DIR.resolve(filename);
        Files.deleteIfExists(thumbnailPath);
    }

    private void validate(MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size exceeds 10MB limit");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Only JPG, PNG, WebP, and GIF images are allowed");
        }
    }

    private String generateThumbnail(Path sourcePath, String filename) throws IOException {
        BufferedImage original = ImageIO.read(sourcePath.toFile());
        if (original == null) return filename;

        int originalWidth = original.getWidth();
        int originalHeight = original.getHeight();

        if (originalWidth <= THUMBNAIL_WIDTH) {
            Files.copy(sourcePath, THUMBNAIL_DIR.resolve(filename));
            return filename;
        }

        int newHeight = (int) ((double) THUMBNAIL_WIDTH / originalWidth * originalHeight);
        BufferedImage thumbnail = new BufferedImage(THUMBNAIL_WIDTH, newHeight, original.getType() == 0 ? BufferedImage.TYPE_INT_ARGB : original.getType());
        Graphics2D g = thumbnail.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g.drawImage(original, 0, 0, THUMBNAIL_WIDTH, newHeight, null);
        g.dispose();

        String formatName = filename.endsWith(".png") ? "png" : "jpg";
        ImageIO.write(thumbnail, formatName, THUMBNAIL_DIR.resolve(filename).toFile());

        return filename;
    }
}
