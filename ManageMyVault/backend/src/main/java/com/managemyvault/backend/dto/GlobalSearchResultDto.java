package com.managemyvault.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GlobalSearchResultDto {
    private UUID id;
    private String name;
    private String assetType; // e.g., "Password", "Configuration", "Organization", "Document"
    private String orgName;
    private String matchSnippet;
}
