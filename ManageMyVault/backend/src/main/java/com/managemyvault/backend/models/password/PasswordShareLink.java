package com.managemyvault.backend.models.password;

import com.managemyvault.backend.models.Password;
import com.managemyvault.backend.models.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Type;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "password_share_links")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PasswordShareLink {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "password_id", nullable = false)
    private Password password;

    @Column(nullable = false, unique = true)
    private String token;

    @Column(name = "token_hash", nullable = false, unique = true)
    private String tokenHash;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    private String label;

    @Column(name = "recipient_email")
    private String recipientEmail;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @Column(name = "max_views")
    private Integer maxViews;

    @Column(name = "view_count", nullable = false)
    @Builder.Default
    private int viewCount = 0;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean isActive = true;

    @Column(name = "require_pin", nullable = false)
    @Builder.Default
    private boolean requirePin = false;

    @Column(name = "pin_hash")
    private String pinHash;

    @Column(name = "pin_attempts")
    @Builder.Default
    private int pinAttempts = 0;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "ip_whitelist", columnDefinition = "inet[]")
    private List<String> ipWhitelist;

    @Column(name = "last_accessed_at")
    private LocalDateTime lastAccessedAt;

    @Column(name = "last_accessed_ip")
    private String lastAccessedIp;

    @Column(name = "revoked_at")
    private LocalDateTime revokedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "revoked_by")
    private User revokedBy;

    @Column(name = "revoke_reason")
    private String revokeReason;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
