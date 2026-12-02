package com.cfs.Drive_Service.dto;

import jakarta.validation.constraints.NotBlank;

public record RenameRequest(
    @NotBlank(message = "New name cannot be empty") String name
) {}
