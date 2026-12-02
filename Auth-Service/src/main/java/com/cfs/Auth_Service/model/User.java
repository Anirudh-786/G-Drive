package com.cfs.Auth_Service.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String password;

    private String avatarUrl;

    @Column(nullable = false)
    private long storageLimitBytes = 15L * 1024 * 1024 * 1024; // 15 GB

    private Instant createdAt;

    protected User() {}

    public User(String name, String email, String password) {
        this.id = UUID.randomUUID();
        this.name = name;
        this.email = email;
        this.password = password;
        this.avatarUrl = "https://lh3.googleusercontent.com/a/default-user=s96-c";
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getEmail() { return email; }
    public String getName() { return name; }
    public String getPassword() { return password; }
    public String getAvatarUrl() { return avatarUrl; }
    public long getStorageLimitBytes() { return storageLimitBytes; }
    public Instant getCreatedAt() { return createdAt; }

    public void setName(String name) { this.name = name; }
    public void setPassword(String password) { this.password = password; }
}
