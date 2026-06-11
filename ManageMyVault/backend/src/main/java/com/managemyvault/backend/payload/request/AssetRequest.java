package com.managemyvault.backend.payload.request;

import lombok.Data;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
public class AssetRequest {
    private UUID orgId;
    private UUID assetTypeId;
    private String name;
    private Map<String, Object> fields;
    private List<String> tags;
}
