package com.managemyvault.backend.payload.request;

import lombok.Data;
import java.util.UUID;

@Data
public class PasswordRequest {
    private UUID orgId;
    private String name;
    private String username;
    private String password; // Will be encrypted
    private String url;
    private String notes; // Will be encrypted
    private boolean isPersonal;
}
