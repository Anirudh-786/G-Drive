package com.cfs.Drive_Service.service;

import com.cfs.Drive_Service.dto.BreadcrumbDto;
import com.cfs.Drive_Service.dto.FileDownload;
import com.cfs.Drive_Service.dto.StorageStatsDto;
import com.cfs.Drive_Service.model.DriveItem;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.InputStream;
import java.util.List;
import java.util.UUID;

@Service
public class DriveService {

    private static final Logger log = LoggerFactory.getLogger(DriveService.class);

    private final ItemService itemService;
    private final RestClient restClient;
    private final String storageUrl;

    public DriveService(
            ItemService itemService,
            @Value("${drive.storage.url:http://localhost:8082}") String storageUrl
    ) {
        this.itemService = itemService;
        this.storageUrl = storageUrl;
        this.restClient = RestClient.builder().baseUrl(storageUrl).build();
    }

    public DriveItem createFolder(String name, UUID parentId, UUID userId) {
        return itemService.create(name, parentId, DriveItem.Kind.FOLDER, 0, null, userId);
    }

    public List<DriveItem> list(UUID parentId, UUID userId) {
        return itemService.list(parentId, userId);
    }

    public DriveItem upload(MultipartFile file, UUID parentId, UUID userId) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot upload an empty file");
        }
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "uploaded_file";
        DriveItem item = itemService.create(
                filename,
                parentId,
                DriveItem.Kind.FILE,
                file.getSize(),
                file.getContentType(),
                userId
        );

        try {
            byte[] bytes = file.getBytes();
            restClient.put()
                    .uri("/internal/objects/{id}", item.getId())
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .contentLength(bytes.length)
                    .body(bytes)
                    .retrieve()
                    .toBodilessEntity();

            return itemService.ready(item.getId());
        } catch (Exception e) {
            log.error("Failed uploading file content to storage service for item {}", item.getId(), e);
            try {
                restClient.delete()
                        .uri("/internal/objects/{id}", item.getId())
                        .retrieve()
                        .toBodilessEntity();
            } catch (Exception ignored) {}
            String detailMsg = e.getMessage();
            if (e instanceof org.springframework.web.client.RestClientResponseException rre) {
                detailMsg = rre.getStatusCode() + " " + rre.getResponseBodyAsString();
            } else if (e.getCause() != null && e.getCause().getMessage() != null) {
                detailMsg += " (" + e.getCause().getMessage() + ")";
            }
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Storage service upload failure: " + detailMsg, e);
        }
    }

    public FileDownload download(UUID id, UUID userId) {
        DriveItem item = itemService.get(id, userId);
        if (item.getKind() != DriveItem.Kind.FILE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Folders cannot be downloaded directly");
        }
        return fetchBlobStream(item);
    }

    public DriveItem enableSharing(UUID id, UUID userId) {
        return itemService.enableSharing(id, userId);
    }

    public DriveItem disableSharing(UUID id, UUID userId) {
        return itemService.disableSharing(id, userId);
    }

    public DriveItem getByShareToken(String shareToken) {
        return itemService.getByShareToken(shareToken);
    }

    public FileDownload downloadShared(String shareToken) {
        DriveItem item = itemService.getByShareToken(shareToken);
        if (item.getKind() != DriveItem.Kind.FILE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Folders cannot be downloaded directly");
        }
        return fetchBlobStream(item);
    }

    private FileDownload fetchBlobStream(DriveItem item) {
        try {
            ResponseEntity<Resource> response = restClient.get()
                    .uri("/internal/objects/{id}", item.getId())
                    .accept(MediaType.APPLICATION_OCTET_STREAM)
                    .retrieve()
                    .toEntity(Resource.class);

            Resource resource = response.getBody();
            InputStream is = resource != null ? resource.getInputStream() : InputStream.nullInputStream();
            return new FileDownload(item.getName(), item.getMediaType(), item.getSize(), is);
        } catch (Exception e) {
            log.error("Failed retrieving file blob for item {}", item.getId(), e);
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File blob content not found");
        }
    }

    public DriveItem moveToTrash(UUID id, UUID userId) {
        return itemService.moveToTrash(id, userId);
    }

    public DriveItem restoreFromTrash(UUID id, UUID userId) {
        return itemService.restoreFromTrash(id, userId);
    }

    public void permanentDelete(UUID id, UUID userId) {
        DriveItem item = itemService.prepareDelete(id, userId);
        if (item.getKind() == DriveItem.Kind.FILE) {
            try {
                restClient.delete()
                        .uri("/internal/objects/{id}", id)
                        .retrieve()
                        .toBodilessEntity();
            } catch (Exception e) {
                log.warn("Could not delete physical blob for item {}", id, e);
            }
        }
        itemService.remove(id);
    }

    public DriveItem toggleStar(UUID id, UUID userId) {
        return itemService.toggleStar(id, userId);
    }

    public DriveItem rename(UUID id, String newName, UUID userId) {
        return itemService.rename(id, newName, userId);
    }

    public DriveItem move(UUID id, UUID newParentId, UUID userId) {
        return itemService.move(id, newParentId, userId);
    }

    public List<DriveItem> listStarred(UUID userId) {
        return itemService.listStarred(userId);
    }

    public List<DriveItem> listTrash(UUID userId) {
        return itemService.listTrash(userId);
    }

    public List<DriveItem> search(String query, String category, UUID userId) {
        return itemService.search(query, category, userId);
    }

    public List<BreadcrumbDto> getBreadcrumbs(UUID id, UUID userId) {
        return itemService.getBreadcrumbs(id, userId);
    }

    public StorageStatsDto getStorageStats(UUID userId) {
        return itemService.getStorageStats(userId);
    }
}
