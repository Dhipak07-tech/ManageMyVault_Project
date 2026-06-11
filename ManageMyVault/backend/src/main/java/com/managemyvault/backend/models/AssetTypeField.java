package com.managemyvault.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "asset_type_fields", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"asset_type_id", "field_name"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssetTypeField {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "asset_type_id")
    private AssetType assetType;

    @Column(name = "field_name", nullable = false)
    private String fieldName;

    @Column(name = "display_name", nullable = false)
    private String displayName;

    @Column(name = "field_type", nullable = false)
    private String fieldType; // TEXT, URL, DATE, PASSWORD, SELECT, IP, NUMBER, RELATED_ASSET, FILE

    @Column(name = "is_required")
    @Builder.Default
    private boolean isRequired = false;

    @Column(name = "is_searchable")
    @Builder.Default
    private boolean isSearchable = true;

    @Column(name = "is_encrypted")
    @Builder.Default
    private boolean isEncrypted = false;

    @Column(name = "options", columnDefinition = "TEXT")
    private String options; // JSON array for SELECT type

    @Column(name = "display_order")
    @Builder.Default
    private int displayOrder = 0;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
