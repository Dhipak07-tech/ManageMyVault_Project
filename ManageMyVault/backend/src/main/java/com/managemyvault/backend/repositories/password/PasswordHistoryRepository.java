package com.managemyvault.backend.repositories.password;

import com.managemyvault.backend.models.password.PasswordHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PasswordHistoryRepository extends JpaRepository<PasswordHistory, UUID> {
    List<PasswordHistory> findByPasswordIdOrderByCreatedAtDesc(UUID passwordId);
}
