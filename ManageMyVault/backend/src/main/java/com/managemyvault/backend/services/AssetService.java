package com.managemyvault.backend.services;

import com.managemyvault.backend.models.Asset;
import com.managemyvault.backend.models.AssetType;
import com.managemyvault.backend.models.Organization;
import com.managemyvault.backend.payload.request.AssetRequest;
import com.managemyvault.backend.repositories.AssetRepository;
import com.managemyvault.backend.repositories.AssetTypeRepository;
import com.managemyvault.backend.repositories.OrganizationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class AssetService {

    @Autowired
    private AssetRepository assetRepository;

    @Autowired
    private AssetTypeRepository assetTypeRepository;

    @Autowired
    private OrganizationRepository orgRepository;

    @Autowired
    private SearchService searchService;

    public List<Asset> getAssetsByOrganization(UUID orgId) {
        return assetRepository.findByOrganizationId(orgId);
    }

    public List<Asset> getAssetsByTypeAndOrganization(String typeSlug, UUID orgId) {
        AssetType type = assetTypeRepository.findBySlug(typeSlug)
                .orElseThrow(() -> new RuntimeException("Asset type not found"));
        return assetRepository.findByAssetTypeIdAndOrganizationId(type.getId(), orgId);
    }

    public Asset createAsset(AssetRequest request) {
        AssetType type = assetTypeRepository.findById(request.getAssetTypeId())
                .orElseThrow(() -> new RuntimeException("Asset type not found"));
        
        Organization org = orgRepository.findById(request.getOrgId())
                .orElseThrow(() -> new RuntimeException("Organization not found"));

        Asset asset = Asset.builder()
                .name(request.getName())
                .assetType(type)
                .organization(org)
                .fields(request.getFields())
                .tags(request.getTags())
                .build();

        asset = assetRepository.save(asset);
        searchService.indexAsset(asset);
        return asset;
    }

    public Asset updateAsset(UUID assetId, AssetRequest request) {
        Asset asset = assetRepository.findById(assetId)
                .orElseThrow(() -> new RuntimeException("Asset not found"));

        if (request.getName() != null) asset.setName(request.getName());
        if (request.getFields() != null) asset.setFields(request.getFields());
        if (request.getTags() != null) asset.setTags(request.getTags());

        asset = assetRepository.save(asset);
        searchService.indexAsset(asset);
        return asset;
    }

    public void deleteAsset(UUID assetId) {
        assetRepository.deleteById(assetId);
        searchService.deleteAssetFromIndex(assetId.toString());
    }
}
