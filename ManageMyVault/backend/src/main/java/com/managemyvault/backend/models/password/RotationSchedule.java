package com.managemyvault.backend.models.password;

import com.managemyvault.backend.models.Password;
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
@Table(name = "rotation_schedules")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RotationSchedule {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "password_id", nullable = false)
    private Password password;

    @Column(name = "interval_days", nullable = false)
    private Integer intervalDays;

    @Column(name = "next_run_at", nullable = false)
    private LocalDateTime nextRunAt;

    @Column(name = "last_run_at")
    private LocalDateTime lastRunAt;

    @Column(name = "notify_days_before")
    @Builder.Default
    private Integer notifyDaysBefore = 7;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "notify_users", columnDefinition = "uuid[]")
    private List<UUID> notifyUsers;

    @Column(name = "is_active")
    @Builder.Default
    private boolean isActive = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
