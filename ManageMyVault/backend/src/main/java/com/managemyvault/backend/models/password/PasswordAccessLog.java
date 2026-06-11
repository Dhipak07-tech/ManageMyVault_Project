package com.managemyvault.backend.models.password;

import com.managemyvault.backend.models.Password;
import com.managemyvault.backend.models.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "password_access_log")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PasswordAccessLog {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "password_id", nullable = false)
    private Password password;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "accessed_by")
    private User accessedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "share_link_id")
    private PasswordShareLink shareLink;

    @Column(nullable = false, length = 50)
    private String action;

    private String reason;

    @Column(name = "ip_address")
    private String ipAddress;

    @Column(name = "user_agent")
    private String userAgent;

    @Column(name = "geo_country", length = 100)
    private String geoCountry;

    @Column(name = "accessed_at", nullable = false, updatable = false)
    private LocalDateTime accessedAt;

    @PrePersist
    protected void onCreate() {
        accessedAt = LocalDateTime.now();
    }
}
