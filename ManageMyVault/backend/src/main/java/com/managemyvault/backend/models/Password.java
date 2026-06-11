package com.managemyvault.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.hibernate.annotations.Type;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.List;

@Entity
@Table(name = "passwords")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Password {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "org_id")
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "asset_id")
    private Asset asset;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "folder_id")
    private com.managemyvault.backend.models.password.PasswordFolder folder;

    @Column(nullable = false)
    private String name;

    private String username;

    @Column(name = "password_encrypted", nullable = false)
    private String passwordEncrypted;

    @Column(name = "password_iv", nullable = false)
    private String passwordIv;

    @Column(name = "password_tag", nullable = false)
    private String passwordTag;

    @Column(length = 2000)
    private String url;

    @Column(name = "notes_encrypted")
    private String notesEncrypted;

    @Column(name = "notes_iv")
    private String notesIv;

    @Column(name = "notes_tag")
    private String notesTag;

    @Column(name = "otp_secret_encrypted")
    private String otpSecretEncrypted;

    @Column(name = "otp_iv")
    private String otpIv;

    @Column(name = "otp_tag")
    private String otpTag;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "text[]")
    private List<String> tags;

    @Column(length = 100)
    private String category;

    @Column(name = "password_strength")
    private Integer passwordStrength = 0;

    @Column(name = "is_personal")
    private boolean isPersonal = false;

    @Column(name = "is_global")
    private boolean isGlobal = false;

    @Column(name = "is_favourite")
    private boolean isFavourite = false;

    @Column(name = "is_archived")
    private boolean isArchived = false;

    @Column(name = "last_rotated_at")
    private LocalDateTime lastRotatedAt;

    @Column(name = "rotation_interval_days")
    private Integer rotationIntervalDays;

    @Column(name = "next_rotation_at")
    private LocalDateTime nextRotationAt;

    @Column(name = "rotation_reminder_sent")
    private boolean rotationReminderSent = false;

    @Column(name = "auto_rotate_enabled")
    private boolean autoRotateEnabled = false;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "restricted_to_roles", columnDefinition = "text[]")
    private List<String> restrictedToRoles;

    @Column(name = "require_reason")
    private boolean requireReason = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "updated_by")
    private User updatedBy;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deleted_by")
    private User deletedBy;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
