package com.cfs.Drive_Service.dto;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

public record FileDownload(String name, String mediaType, long size, InputStream inputStream) implements AutoCloseable {

    public void writeTo(OutputStream outputStream) throws IOException {
        if (inputStream != null) {
            try (inputStream) {
                inputStream.transferTo(outputStream);
            } catch (Exception e) {
                throw new IOException("Failed to stream content", e);
            }
        }
    }

    @Override
    public void close() throws Exception {
        if (inputStream != null) {
            inputStream.close();
        }
    }
}
