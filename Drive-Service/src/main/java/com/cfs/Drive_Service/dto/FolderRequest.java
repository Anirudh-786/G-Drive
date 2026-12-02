package com.cfs.Drive_Service.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public record FolderRequest(
    @NotBlank(message = "Folder name cannot be empty") String name, 
    UUID parentId
) {}
