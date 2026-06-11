package com.managemyvault.backend.repositories;

import com.managemyvault.backend.models.AssetTypeField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AssetTypeFieldRepository extends JpaRepository<AssetTypeField, UUID> {
    List<AssetTypeField> findByAssetTypeIdOrderByDisplayOrderAsc(UUID assetTypeId);
}
