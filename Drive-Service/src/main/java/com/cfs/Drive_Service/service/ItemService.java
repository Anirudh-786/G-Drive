package com.cfs.Drive_Service.service;

import com.cfs.Drive_Service.dto.BreadcrumbDto;
import com.cfs.Drive_Service.dto.StorageStatsDto;
import com.cfs.Drive_Service.model.DriveItem;
import com.cfs.Drive_Service.repository.ItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;

@Service
public class ItemService {

    private static final long FIFTEEN_GB = 15L * 1024 * 1024 * 1024; // 15 GB quota default

    private final ItemRepository itemRepository;

    public ItemService(ItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    @Transactional
    public DriveItem create(String name, UUID parentId, DriveItem.Kind kind, long size, String mediaType, UUID userId) {
        validateName(name);

        if (parentId != null) {
            DriveItem parent = itemRepository.lockById(parentId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parent folder not found"));
            if (parent.getKind() != DriveItem.Kind.FOLDER || parent.getStatus() != DriveItem.Status.READY || parent.isTrashed()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Parent must be an active, available folder");
            }
        }
        return itemRepository.saveAndFlush(new DriveItem(name, parentId, kind, size, mediaType, userId));
    }

    @Transactional(readOnly = true)
    public List<DriveItem> list(UUID parentId, UUID userId) {
        if (parentId != null) {
            DriveItem parent = get(parentId, userId);
            if (parent.getKind() != DriveItem.Kind.FOLDER) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Parent must be a folder");
            }
            return itemRepository.findByParentIdAndUser(parentId, DriveItem.Status.READY, userId);
        }
        return itemRepository.findRootByUser(DriveItem.Status.READY, userId);
    }

    @Transactional(readOnly = true)
    public DriveItem get(UUID id, UUID userId) {
        DriveItem item = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        if (item.getStatus() != DriveItem.Status.READY) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Item is not ready");
        }
        return item;
    }

    @Transactional
    public DriveItem ready(UUID id) {
        DriveItem item = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        if (item.getStatus() != DriveItem.Status.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Upload is no longer pending");
        }
        item.setStatus(DriveItem.Status.READY);
        return itemRepository.save(item);
    }

    @Transactional
    public DriveItem toggleStar(UUID id, UUID userId) {
        DriveItem item = get(id, userId);
        item.setStarred(!item.isStarred());
        item.setUpdatedAt(Instant.now());
        return itemRepository.save(item);
    }

    @Transactional
    public DriveItem enableSharing(UUID id, UUID userId) {
        DriveItem item = get(id, userId);
        if (!item.isShared() || item.getShareToken() == null) {
            item.setShared(true);
            item.setShareToken(UUID.randomUUID().toString().replace("-", ""));
            item.setUpdatedAt(Instant.now());
        }
        return itemRepository.save(item);
    }

    @Transactional
    public DriveItem disableSharing(UUID id, UUID userId) {
        DriveItem item = get(id, userId);
        item.setShared(false);
        item.setUpdatedAt(Instant.now());
        return itemRepository.save(item);
    }

    @Transactional(readOnly = true)
    public DriveItem getByShareToken(String shareToken) {
        DriveItem item = itemRepository.findByShareTokenAndTrashedFalseAndStatus(shareToken, DriveItem.Status.READY)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shared link not found or has been revoked"));
        if (!item.isShared()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sharing is disabled for this file");
        }
        return item;
    }

    @Transactional
    public DriveItem rename(UUID id, String newName, UUID userId) {
        validateName(newName);
        DriveItem item = get(id, userId);
        item.setName(newName);
        item.setUpdatedAt(Instant.now());
        return itemRepository.save(item);
    }

    @Transactional
    public DriveItem move(UUID id, UUID newParentId, UUID userId) {
        DriveItem item = get(id, userId);
        if (newParentId != null) {
            if (newParentId.equals(id)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot move folder into itself");
            }
            DriveItem parent = get(newParentId, userId);
            if (parent.getKind() != DriveItem.Kind.FOLDER) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Target destination must be a folder");
            }
        }
        item.setParentId(newParentId);
        item.setUpdatedAt(Instant.now());
        return itemRepository.save(item);
    }

    @Transactional
    public DriveItem moveToTrash(UUID id, UUID userId) {
        DriveItem item = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        if (item.getStatus() == DriveItem.Status.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Upload still pending");
        }
        item.setTrashed(true);
        item.setUpdatedAt(Instant.now());
        return itemRepository.save(item);
    }

    @Transactional
    public DriveItem restoreFromTrash(UUID id, UUID userId) {
        DriveItem item = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        item.setTrashed(false);
        item.setUpdatedAt(Instant.now());
        return itemRepository.save(item);
    }

    @Transactional
    public DriveItem prepareDelete(UUID id, UUID userId) {
        DriveItem item = itemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        if (item.getKind() == DriveItem.Kind.FOLDER && itemRepository.existsByParentIdAndTrashedFalse(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Folder is not empty");
        }
        item.setStatus(DriveItem.Status.DELETING);
        return itemRepository.save(item);
    }

    @Transactional
    public void remove(UUID id) {
        itemRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<DriveItem> listStarred(UUID userId) {
        return itemRepository.findStarredByUser(DriveItem.Status.READY, userId);
    }

    @Transactional(readOnly = true)
    public List<DriveItem> listTrash(UUID userId) {
        return itemRepository.findTrashByUser(DriveItem.Status.READY, userId);
    }

    @Transactional(readOnly = true)
    public List<DriveItem> search(String query, String category, UUID userId) {
        List<DriveItem> items;
        if (query != null && !query.isBlank()) {
            items = itemRepository.searchByNameByUser(query.trim(), DriveItem.Status.READY, userId);
        } else {
            items = itemRepository.findActiveByUser(DriveItem.Status.READY, userId);
        }

        if (category != null && !category.isBlank() && !"all".equalsIgnoreCase(category)) {
            items = items.stream().filter(item -> {
                if (item.getKind() == DriveItem.Kind.FOLDER) return "folder".equalsIgnoreCase(category) || "folders".equalsIgnoreCase(category);
                String mt = item.getMediaType().toLowerCase();
                return switch (category.toLowerCase()) {
                    case "image", "images" -> mt.startsWith("image/");
                    case "video", "videos" -> mt.startsWith("video/");
                    case "audio" -> mt.startsWith("audio/");
                    case "document", "documents", "pdf" -> mt.contains("pdf") || mt.contains("text") || mt.contains("json") || mt.contains("msword") || mt.contains("officedocument");
                    default -> true;
                };
            }).toList();
        }

        return items;
    }

    @Transactional(readOnly = true)
    public List<BreadcrumbDto> getBreadcrumbs(UUID id, UUID userId) {
        List<BreadcrumbDto> breadcrumbs = new ArrayList<>();
        UUID currentId = id;
        Set<UUID> visited = new HashSet<>();

        while (currentId != null && !visited.contains(currentId)) {
            visited.add(currentId);
            Optional<DriveItem> opt = itemRepository.findById(currentId);
            if (opt.isPresent()) {
                DriveItem item = opt.get();
                breadcrumbs.add(0, new BreadcrumbDto(item.getId(), item.getName()));
                currentId = item.getParentId();
            } else {
                break;
            }
        }
        return breadcrumbs;
    }

    @Transactional(readOnly = true)
    public StorageStatsDto getStorageStats(UUID userId) {
        List<DriveItem> activeItems = itemRepository.findActiveByUser(DriveItem.Status.READY, userId);
        long totalBytes = 0;
        long fileCount = 0;
        long folderCount = 0;
        Map<String, Long> categorySizes = new HashMap<>();
        categorySizes.put("images", 0L);
        categorySizes.put("documents", 0L);
        categorySizes.put("videos", 0L);
        categorySizes.put("audio", 0L);
        categorySizes.put("other", 0L);

        for (DriveItem item : activeItems) {
            if (item.getKind() == DriveItem.Kind.FOLDER) {
                folderCount++;
            } else {
                fileCount++;
                long size = item.getSize();
                totalBytes += size;
                String mt = item.getMediaType() != null ? item.getMediaType().toLowerCase() : "";
                if (mt.startsWith("image/")) {
                    categorySizes.put("images", categorySizes.get("images") + size);
                } else if (mt.startsWith("video/")) {
                    categorySizes.put("videos", categorySizes.get("videos") + size);
                } else if (mt.startsWith("audio/")) {
                    categorySizes.put("audio", categorySizes.get("audio") + size);
                } else if (mt.contains("pdf") || mt.contains("text") || mt.contains("doc") || mt.contains("json")) {
                    categorySizes.put("documents", categorySizes.get("documents") + size);
                } else {
                    categorySizes.put("other", categorySizes.get("other") + size);
                }
            }
        }

        return new StorageStatsDto(totalBytes, FIFTEEN_GB, fileCount, folderCount, categorySizes);
    }

    private void validateName(String name) {
        if (name == null || name.isBlank() || name.length() > 255 || name.equals(".")
                || name.equals("..") || name.contains("/") || name.contains("\\")
                || name.chars().anyMatch(Character::isISOControl)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid file or folder name");
        }
    }
}
