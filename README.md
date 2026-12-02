# Google Drive Microservices System

A complete microservices-based Google Drive clone built with Spring Boot 3, Java 21, React, Vite, and Local Machine File Storage.

---

## 🏗️ Architecture Overview

The system consists of **5 decoupled microservices**:

```
                  ┌────────────────────────────────────────┐
                  │   Google Drive Frontend (React/Vite)   │
                  │             http://localhost:3000      │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │             Gateway-Service            │
                  │             http://localhost:8080      │
                  └──────┬────────────┬────────────┬───────┘
                         │            │            │
          ┌──────────────┘            │            └──────────────┐
          ▼                           ▼                           ▼
┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
│   Auth-Service   │        │  Drive-Service   │        │ Storage-Service  │
│  Port: 8084      │        │  Port: 8081      │◄───────┤ Port: 8082       │
│  (Users & Auth)  │        │(Folder & File)   │ Feign  │(Local Machine    │
└──────────────────┘        └──────────────────┘        │ Disk Storage)    │
                                                        └──────────────────┘
```

### Microservices Breakdown:

| Service | Port | Tech Stack | Description |
| :--- | :--- | :--- | :--- |
| **`Gateway-Service`** | `8080` | Spring Cloud Gateway MVC | API Gateway routing request traffic, CORS handling, authentication token forwarding. |
| **`Drive-Service`** | `8081` | Spring Boot 3, JPA, Feign, H2 | Metadata manager for folder hierarchy, file metadata, search, breadcrumbs, trash, starring, and storage quota stats. |
| **`Storage-Service`** | `8082` | Spring Boot 3, Java IO/NIO | Physical Storage Engine storing raw file blobs directly on the local machine laptop disk (`./data/objects`). Supports streaming uploads/downloads. |
| **`Auth-Service`** | `8084` | Spring Boot 3, JPA, H2 | User registration, login, profile details, and storage quota allocation. |
| **`Frontend-Service`** | `3000` | React 18, Vite, Vanilla CSS | Pixel-perfect Google Drive UI with sidebar navigation, drag & drop uploads, grid/list view, breadcrumbs, context menu, and inline media preview modal. |

---

## ✨ Features Implemented

1. **Folder & File Management**:
   - Create nested subfolders with unlimited hierarchy.
   - Upload any file from local desktop (Images, Videos, PDFs, Audio, Text, Archives).
   - Drag-and-drop file upload overlay.
   - Breadcrumb navigation path.
   - Grid View cards and detailed List View table.

2. **Google Drive Core Capabilities**:
   - **Search Bar**: Search items by name with category filters (Images, Documents, Videos, Audio, Folders).
   - **Starred Items**: Favorite files/folders for quick access.
   - **Trash Bin**: Soft delete items, restore from trash, or permanently purge file & disk content.
   - **Rename & Move**: Inline renaming and moving items to different destination folders.
   - **File Previews**: High-resolution image zoom, video player, audio player, PDF viewer, text viewer.

3. **Storage & Quota Management**:
   - Local Machine Laptop disk persistence under `./data/objects`.
   - Real-time Storage Indicator bar on sidebar displaying used storage vs total 15 GB quota.
   - Interactive Storage Analytics Modal breaking down storage by file type (Images, Videos, Documents, Audio, Others).

4. **Modern UI Aesthetics**:
   - Google Sans / Product Sans design system matching Google Drive.
   - Dark Mode / Light Mode toggle.
   - Right-click context menus.
   - Real-time upload progress floating widget.

---

## 🚀 How to Run

### Option 1: Run all services at once (Windows Batch)
Double-click `run-all-services.cmd` or run in terminal:
```cmd
run-all-services.cmd
```

### Option 2: Run individually in separate terminal windows

1. **Start Storage-Service (Port 8082)**:
   ```bash
   cd Storage-Service
   mvn spring-boot:run
   ```

2. **Start Drive-Service (Port 8081)**:
   ```bash
   cd Drive-Service
   mvn spring-boot:run
   ```

3. **Start Auth-Service (Port 8084)**:
   ```bash
   cd Auth-Service
   mvn spring-boot:run
   ```

4. **Start Gateway-Service (Port 8080)**:
   ```bash
   cd Gateway-Service
   mvn spring-boot:run
   ```

5. **Start Frontend-Service (Port 3000)**:
   ```bash
   cd Frontend-Service
   npm run dev
   ```

Open browser at **`http://localhost:3000`**.
