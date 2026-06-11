package com.managemyvault.backend.repositories;

import com.managemyvault.backend.models.Asset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AssetRepository extends JpaRepository<Asset, UUID> {
    List<Asset> findByAssetTypeId(UUID assetTypeId);
    List<Asset> findByOrganizationId(UUID orgId);
    List<Asset> findByAssetTypeIdAndOrganizationId(UUID assetTypeId, UUID orgId);
}
