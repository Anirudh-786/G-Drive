package com.cfs.Drive_Service.controller;

import com.cfs.Drive_Service.dto.*;
import com.cfs.Drive_Service.model.DriveItem;
import com.cfs.Drive_Service.service.DriveService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class DriveController {

    private final DriveService drive;

    public DriveController(DriveService drive) {
        this.drive = drive;
    }

    @PostMapping("/folders")
    @ResponseStatus(HttpStatus.CREATED)
    public DriveItem createFolder(
            @Valid @RequestBody FolderRequest request,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.createFolder(request.name(), request.parentId(), userId);
    }

    @GetMapping("/items")
    public List<DriveItem> list(
            @RequestParam(required = false) UUID parentId,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.list(parentId, userId);
    }

    @PostMapping(value = "/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public DriveItem upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) UUID parentId,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.upload(file, parentId, userId);
    }

    @PutMapping("/items/{id}/share")
    public DriveItem enableSharing(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.enableSharing(id, userId);
    }

    @PutMapping("/items/{id}/unshare")
    public DriveItem disableSharing(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.disableSharing(id, userId);
    }

    @GetMapping("/public/items/{shareToken}")
    public DriveItem getPublicItem(@PathVariable String shareToken) {
        return drive.getByShareToken(shareToken);
    }

    @GetMapping("/public/items/{shareToken}/download")
    public ResponseEntity<StreamingResponseBody> downloadPublicItem(@PathVariable String shareToken) {
        FileDownload download = drive.downloadShared(shareToken);
        try {
            MediaType mediaType = download.mediaType() != null ?
                    MediaType.parseMediaType(download.mediaType()) : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            ContentDisposition.attachment()
                                    .filename(download.name(), StandardCharsets.UTF_8)
                                    .build().toString())
                    .header("X-Content-Type-Options", "nosniff")
                    .contentType(mediaType)
                    .contentLength(download.size())
                    .body(download::writeTo);
        } catch (RuntimeException failure) {
            try { download.close(); } catch (Exception ignored) {}
            throw failure;
        }
    }

    @GetMapping("/public/items/{shareToken}/preview")
    public ResponseEntity<StreamingResponseBody> previewPublicItem(@PathVariable String shareToken) {
        FileDownload download = drive.downloadShared(shareToken);
        try {
            MediaType mediaType = download.mediaType() != null ?
                    MediaType.parseMediaType(download.mediaType()) : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            ContentDisposition.inline()
                                    .filename(download.name(), StandardCharsets.UTF_8)
                                    .build().toString())
                    .contentType(mediaType)
                    .contentLength(download.size())
                    .body(download::writeTo);
        } catch (RuntimeException failure) {
            try { download.close(); } catch (Exception ignored) {}
            throw failure;
        }
    }

    @GetMapping("/items/{id}/download")
    public ResponseEntity<StreamingResponseBody> download(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        FileDownload download = drive.download(id, userId);
        try {
            MediaType mediaType = download.mediaType() != null ?
                    MediaType.parseMediaType(download.mediaType()) : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            ContentDisposition.attachment()
                                    .filename(download.name(), StandardCharsets.UTF_8)
                                    .build().toString())
                    .header("X-Content-Type-Options", "nosniff")
                    .contentType(mediaType)
                    .contentLength(download.size())
                    .body(download::writeTo);
        } catch (RuntimeException failure) {
            try { download.close(); } catch (Exception ignored) {}
            throw failure;
        }
    }

    @GetMapping("/items/{id}/preview")
    public ResponseEntity<StreamingResponseBody> preview(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        FileDownload download = drive.download(id, userId);
        try {
            MediaType mediaType = download.mediaType() != null ?
                    MediaType.parseMediaType(download.mediaType()) : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            ContentDisposition.inline()
                                    .filename(download.name(), StandardCharsets.UTF_8)
                                    .build().toString())
                    .contentType(mediaType)
                    .contentLength(download.size())
                    .body(download::writeTo);
        } catch (RuntimeException failure) {
            try { download.close(); } catch (Exception ignored) {}
            throw failure;
        }
    }

    @PutMapping("/items/{id}/star")
    public DriveItem toggleStar(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.toggleStar(id, userId);
    }

    @PutMapping("/items/{id}/rename")
    public DriveItem rename(
            @PathVariable UUID id,
            @Valid @RequestBody RenameRequest request,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.rename(id, request.name(), userId);
    }

    @PutMapping("/items/{id}/move")
    public DriveItem move(
            @PathVariable UUID id,
            @RequestBody MoveRequest request,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.move(id, request.newParentId(), userId);
    }

    @DeleteMapping("/items/{id}/trash")
    public DriveItem moveToTrash(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.moveToTrash(id, userId);
    }

    @PutMapping("/items/{id}/restore")
    public DriveItem restoreFromTrash(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.restoreFromTrash(id, userId);
    }

    @DeleteMapping("/items/{id}/permanent")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void permanentDelete(
            @PathVariable UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        drive.permanentDelete(id, userId);
    }

    @GetMapping("/items/starred")
    public List<DriveItem> listStarred(@RequestParam(required = false) UUID userId) {
        return drive.listStarred(userId);
    }

    @GetMapping("/items/trash")
    public List<DriveItem> listTrash(@RequestParam(required = false) UUID userId) {
        return drive.listTrash(userId);
    }

    @GetMapping("/items/search")
    public List<DriveItem> search(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.search(query, category, userId);
    }

    @GetMapping("/items/breadcrumbs")
    public List<BreadcrumbDto> getBreadcrumbs(
            @RequestParam(required = false) UUID id,
            @RequestParam(required = false) UUID userId
    ) {
        return drive.getBreadcrumbs(id, userId);
    }

    @GetMapping("/storage/stats")
    public StorageStatsDto getStorageStats(@RequestParam(required = false) UUID userId) {
        return drive.getStorageStats(userId);
    }
}
