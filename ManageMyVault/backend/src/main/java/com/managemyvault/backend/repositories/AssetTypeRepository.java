package com.managemyvault.backend.repositories;

import com.managemyvault.backend.models.AssetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AssetTypeRepository extends JpaRepository<AssetType, UUID> {
    Optional<AssetType> findBySlug(String slug);
    List<AssetType> findBySidebarCategory(String sidebarCategory);
}
