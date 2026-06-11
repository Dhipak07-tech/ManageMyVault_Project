package com.managemyvault.backend.repositories.password;

import com.managemyvault.backend.models.password.RotationSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface RotationScheduleRepository extends JpaRepository<RotationSchedule, UUID> {
    List<RotationSchedule> findByPasswordId(UUID passwordId);

    @Query("SELECT r FROM RotationSchedule r WHERE r.isActive = true AND r.nextRunAt <= :targetDate")
    List<RotationSchedule> findActiveSchedulesDueBefore(LocalDateTime targetDate);
}
