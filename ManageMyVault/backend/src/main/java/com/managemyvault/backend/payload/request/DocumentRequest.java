package com.managemyvault.backend.payload.request;

import lombok.Data;
import java.util.List;
import java.util.UUID;

@Data
public class DocumentRequest {
    private UUID orgId;
    private String title;
    private String content; // JSON from TipTap
    private String contentText; // Extracted plain text
    private List<String> tags;
    private boolean isTemplate;
}
