package com.managemyvault.backend.repositories.password;

import com.managemyvault.backend.models.password.PasswordShareLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PasswordShareLinkRepository extends JpaRepository<PasswordShareLink, UUID> {
    Optional<PasswordShareLink> findByTokenHash(String tokenHash);
    List<PasswordShareLink> findByPasswordIdOrderByCreatedAtDesc(UUID passwordId);

    @Modifying
    @Query("UPDATE PasswordShareLink s SET s.isActive = false WHERE s.isActive = true AND s.expiresAt < :now")
    int deactivateExpiredLinks(LocalDateTime now);
}
