package com.managemyvault.backend.repositories.password;

import com.managemyvault.backend.models.password.PasswordLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PasswordLinkRepository extends JpaRepository<PasswordLink, UUID> {
    List<PasswordLink> findByPasswordId(UUID passwordId);
    List<PasswordLink> findByEntityTypeAndEntityId(PasswordLink.EntityType entityType, UUID entityId);
    void deleteByPasswordIdAndEntityTypeAndEntityId(UUID passwordId, PasswordLink.EntityType entityType, UUID entityId);
}
