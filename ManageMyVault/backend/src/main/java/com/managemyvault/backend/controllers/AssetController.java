package com.managemyvault.backend.controllers;

import com.managemyvault.backend.models.Asset;
import com.managemyvault.backend.models.AssetType;
import com.managemyvault.backend.payload.request.AssetRequest;
import com.managemyvault.backend.repositories.AssetTypeRepository;
import com.managemyvault.backend.services.AssetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/assets")
public class AssetController {

    @Autowired
    private AssetService assetService;

    @Autowired
    private AssetTypeRepository assetTypeRepository;

    @GetMapping("/types")
    public ResponseEntity<List<AssetType>> getAllAssetTypes() {
        return ResponseEntity.ok(assetTypeRepository.findAll());
    }

    @GetMapping("/org/{orgId}")
    public ResponseEntity<List<Asset>> getAssetsByOrg(@PathVariable UUID orgId) {
        return ResponseEntity.ok(assetService.getAssetsByOrganization(orgId));
    }

    @GetMapping("/org/{orgId}/type/{typeSlug}")
    public ResponseEntity<List<Asset>> getAssetsByTypeAndOrg(
            @PathVariable UUID orgId,
            @PathVariable String typeSlug) {
        return ResponseEntity.ok(assetService.getAssetsByTypeAndOrganization(typeSlug, orgId));
    }

    @PostMapping
    public ResponseEntity<Asset> createAsset(@RequestBody AssetRequest request) {
        return ResponseEntity.ok(assetService.createAsset(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Asset> updateAsset(@PathVariable UUID id, @RequestBody AssetRequest request) {
        return ResponseEntity.ok(assetService.updateAsset(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAsset(@PathVariable UUID id) {
        assetService.deleteAsset(id);
        return ResponseEntity.ok().build();
    }
}
