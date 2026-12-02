package com.cfs.Drive_Service.dto;

import java.util.Map;

public record StorageStatsDto(
    long totalSizeBytes,
    long maxSizeBytes,
    long fileCount,
    long folderCount,
    Map<String, Long> sizeByCategory
) {}
