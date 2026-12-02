package com.cfs.Drive_Service.repository;

import com.cfs.Drive_Service.model.DriveItem;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ItemRepository extends JpaRepository<DriveItem, UUID> {

    @Query("select i from DriveItem i where i.parentId = :parentId and (i.trashed = false or i.trashed is null) and (i.status = :status or i.status is null) and (:userId is null or i.userId = :userId or i.userId is null) order by i.name asc")
    List<DriveItem> findByParentIdAndUser(@Param("parentId") UUID parentId, @Param("status") DriveItem.Status status, @Param("userId") UUID userId);

    @Query("select i from DriveItem i where i.parentId is null and (i.trashed = false or i.trashed is null) and (i.status = :status or i.status is null) and (:userId is null or i.userId = :userId or i.userId is null) order by i.name asc")
    List<DriveItem> findRootByUser(@Param("status") DriveItem.Status status, @Param("userId") UUID userId);

    @Query("select i from DriveItem i where i.starred = true and (i.trashed = false or i.trashed is null) and (i.status = :status or i.status is null) and (:userId is null or i.userId = :userId or i.userId is null) order by i.name asc")
    List<DriveItem> findStarredByUser(@Param("status") DriveItem.Status status, @Param("userId") UUID userId);

    @Query("select i from DriveItem i where i.trashed = true and (i.status = :status or i.status is null) and (:userId is null or i.userId = :userId or i.userId is null) order by i.trashedAt desc")
    List<DriveItem> findTrashByUser(@Param("status") DriveItem.Status status, @Param("userId") UUID userId);

    @Query("select i from DriveItem i where lower(i.name) like lower(concat('%', :name, '%')) and (i.trashed = false or i.trashed is null) and (i.status = :status or i.status is null) and (:userId is null or i.userId = :userId or i.userId is null)")
    List<DriveItem> searchByNameByUser(@Param("name") String name, @Param("status") DriveItem.Status status, @Param("userId") UUID userId);

    @Query("select i from DriveItem i where (i.trashed = false or i.trashed is null) and (i.status = :status or i.status is null) and (:userId is null or i.userId = :userId or i.userId is null)")
    List<DriveItem> findActiveByUser(@Param("status") DriveItem.Status status, @Param("userId") UUID userId);

    Optional<DriveItem> findByShareTokenAndTrashedFalseAndStatus(String shareToken, DriveItem.Status status);

    boolean existsByParentIdAndTrashedFalse(UUID parentId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from DriveItem i where i.id = :id")
    Optional<DriveItem> lockById(@Param("id") UUID id);
}
