package com.managemyvault.backend.models;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class AssetDocument {
    private String id; // Asset UUID string
    private String orgId;
    private String assetTypeId;
    private String name;
    private List<String> tags;
    private Map<String, Object> fields;
}
