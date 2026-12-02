package com.cfs.Storage_Service.service;

import com.cfs.Storage_Service.repository.DataStore;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Path;
import java.util.UUID;

@Service
public class StorageService {
  private final DataStore store;


    public StorageService(DataStore store) {
        this.store = store;
    }

    public void put(UUID id, InputStream input) throws IOException {
        store.put(id, input);
    }

    public void put(UUID id, MultipartFile file) throws IOException {
        try (var input = file.getInputStream()) {
            store.put(id, input);
        }
    }

    public Resource get(UUID id)
    {
       return store.get(id);
    }

    public void delete(UUID id) throws IOException
    {
        store.delete(id);
    }

    public java.util.Map<String, Object> getStats() throws IOException {
        return store.getStats();
    }
}

