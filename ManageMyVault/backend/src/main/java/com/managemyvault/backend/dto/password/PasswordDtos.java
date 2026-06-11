package com.managemyvault.backend.dto.password;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class PasswordDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreatePasswordRequest {
        @NotBlank
        private String name;
        private String username;
        @NotBlank
        private String password;
        private String url;
        private String notes;
        private String otpSecret;
        private UUID orgId;
        private UUID folderId;
        private List<String> tags;
        private String category;
        private boolean isPersonal;
        private boolean isGlobal;
        private boolean isFavourite;
        private Integer rotationIntervalDays;
        private boolean autoRotateEnabled;
        private List<String> restrictedToRoles;
        private boolean requireReason;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdatePasswordRequest {
        private String name;
        private String username;
        private String password; // if changed
        private String url;
        private String notes;
        private String otpSecret;
        private UUID folderId;
        private List<String> tags;
        private String category;
        private Boolean isPersonal;
        private Boolean isGlobal;
        private Boolean isFavourite;
        private Integer rotationIntervalDays;
        private Boolean autoRotateEnabled;
        private List<String> restrictedToRoles;
        private Boolean requireReason;
        private String updateReason; // audit log reason
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PasswordResponseDto {
        private UUID id;
        private UUID accountId;
        private UUID orgId;
        private UUID folderId;
        private String name;
        private String username;
        private String url;
        private List<String> tags;
        private String category;
        private int passwordStrength;
        private boolean isPersonal;
        private boolean isGlobal;
        private boolean isFavourite;
        private boolean isArchived;
        private LocalDateTime lastRotatedAt;
        private Integer rotationIntervalDays;
        private LocalDateTime nextRotationAt;
        private boolean autoRotateEnabled;
        private boolean requireReason;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private boolean hasNotes;
        private boolean hasOtp;
        private String orgName;
        private String ownerName;
        private List<String> linkedAssets;
        private String status;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RevealRequest {
        private String reason;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RevealPasswordResponse {
        private String value;
        private String notes;
        private String otpSecret;
        private int expiresInSeconds;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RotatePasswordRequest {
        private String newPassword; // if null, auto-generate
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GeneratePasswordRequest {
        @Min(8) @Max(128)
        private int length = 16;
        private boolean uppercase = true;
        private boolean lowercase = true;
        private boolean numbers = true;
        private boolean symbols = true;
        private boolean excludeAmbiguous = false;
        private String customExcludeChars;
        @Min(1) @Max(10)
        private int count = 1;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GeneratedPassword {
        private String value;
        private int strength;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GeneratePasswordResponse {
        private List<GeneratedPassword> passwords;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateShareLinkRequest {
        private String label;
        private String recipientEmail;
        private Integer expiryHours;
        private Integer maxViews;
        private boolean requirePin;
        private List<String> ipWhitelist;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ShareLinkResponse {
        private UUID linkId;
        private String token; // The raw token, returned once
        private String pin; // The raw PIN if required, returned once
        private String shareUrl;
        private LocalDateTime expiresAt;
        private Integer maxViews;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ShareAccessRequest {
        private String pin;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SharedPasswordResponse {
        private String name;
        private String username;
        private String url;
        private String value;
        private String notes;
        private int expiresInSeconds;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RequestAccessDto {
        private String reason;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PasswordLinkDto {
        private UUID id;
        private UUID passwordId;
        private String entityType;
        private UUID entityId;
        private String linkedBy;
        private LocalDateTime linkedAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreatePasswordLinkRequest {
        private String entityType;
        private UUID entityId;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PasswordCategoryDto {
        private UUID id;
        private String name;
        private String color;
        private String icon;
        private List<String> restrictedToRoles;
        private boolean isDefault;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateCategoryRequest {
        private String name;
        private String color;
        private String icon;
        private List<String> restrictedToRoles;
    }
}
