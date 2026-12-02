package com.cfs.Storage_Service.repository;

import com.cfs.Storage_Service.config.StorageProperties;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Repository;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Repository
public class DataStore {

    private final Path root;

    public DataStore(StorageProperties properties) throws IOException {
        String dir = (properties != null && properties.directory() != null && !properties.directory().isBlank())
                ? properties.directory()
                : "./data/objects";
        this.root = Path.of(dir).toAbsolutePath().normalize();
        Files.createDirectories(this.root);
    }

    public void put(UUID id, InputStream input) throws IOException {
        Path target = root.resolve(id.toString());
        Files.copy(input, target, StandardCopyOption.REPLACE_EXISTING);
    }

    public Resource get(UUID id) throws ResponseStatusException {
        Path path = root.resolve(id.toString());
        if (!Files.isRegularFile(path)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Content not found");
        }
        return new FileSystemResource(path);
    }

    public void delete(UUID id) throws IOException {
        Files.deleteIfExists(root.resolve(id.toString()));
    }

    public Map<String, Object> getStats() throws IOException {
        long totalSize = 0;
        long fileCount = 0;
        if (Files.exists(root)) {
            try (var stream = Files.list(root)) {
                var files = stream.filter(Files::isRegularFile).toList();
                fileCount = files.size();
                for (Path path : files) {
                    totalSize += Files.size(path);
                }
            }
        }
        return Map.of(
            "totalSizeBytes", totalSize,
            "fileCount", fileCount,
            "rootDirectory", root.toString()
        );
    }
}
