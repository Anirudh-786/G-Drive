package com.cfs.Drive_Service.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "drive_items")
public class DriveItem {

    public enum Kind { FILE, FOLDER }
    public enum Status { PENDING, READY, DELETING }

    @Id
    private UUID id;

    @Column(nullable = false)
    private String name;

    private UUID parentId;
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Kind kind;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    private Long size = 0L;
    private String mediaType;

    private Boolean starred = false;
    private Boolean trashed = false;
    private Boolean shared = false;

    @Column(unique = true)
    private String shareToken;

    private Instant trashedAt;

    @Column(nullable = false)
    private Instant createdAt;

    private Instant updatedAt;

    @Version
    private Long version = 0L;

    protected DriveItem() {}

    public DriveItem(String name, UUID parentId, Kind kind, long size, String mediaType, UUID userId) {
        this.id = UUID.randomUUID();
        this.name = name;
        this.parentId = parentId;
        this.userId = userId;
        this.kind = kind;
        this.size = size;
        this.mediaType = mediaType != null ? mediaType : "application/octet-stream";
        this.status = kind == Kind.FOLDER ? Status.READY : Status.PENDING;
        this.starred = false;
        this.trashed = false;
        this.shared = false;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public UUID getParentId() { return parentId; }
    public void setParentId(UUID parentId) { this.parentId = parentId; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public Kind getKind() { return kind; }
    public void setKind(Kind kind) { this.kind = kind; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public long getSize() { return size != null ? size : 0L; }
    public void setSize(long size) { this.size = size; }

    public String getMediaType() { return mediaType; }
    public void setMediaType(String mediaType) { this.mediaType = mediaType; }

    public boolean isStarred() { return Boolean.TRUE.equals(starred); }
    public void setStarred(boolean starred) { this.starred = starred; }

    public boolean isTrashed() { return Boolean.TRUE.equals(trashed); }
    public void setTrashed(boolean trashed) {
        this.trashed = Boolean.TRUE.equals(trashed);
        this.trashedAt = this.trashed ? Instant.now() : null;
    }

    public boolean isShared() { return Boolean.TRUE.equals(shared); }
    public void setShared(boolean shared) { this.shared = shared; }

    public String getShareToken() { return shareToken; }
    public void setShareToken(String shareToken) { this.shareToken = shareToken; }

    public Instant getTrashedAt() { return trashedAt; }
    public void setTrashedAt(Instant trashedAt) { this.trashedAt = trashedAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public Long getVersion() { return version != null ? version : 0L; }
    public void setVersion(Long version) { this.version = version != null ? version : 0L; }
}
