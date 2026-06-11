package com.managemyvault.backend.repositories.password;

import com.managemyvault.backend.models.password.PasswordAccessLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PasswordAccessLogRepository extends JpaRepository<PasswordAccessLog, UUID> {
    List<PasswordAccessLog> findByPasswordIdOrderByAccessedAtDesc(UUID passwordId);
    List<PasswordAccessLog> findTop50ByPasswordIdOrderByAccessedAtDesc(UUID passwordId);
}
