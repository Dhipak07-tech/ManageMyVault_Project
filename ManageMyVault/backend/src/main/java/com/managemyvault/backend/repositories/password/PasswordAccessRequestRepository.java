package com.managemyvault.backend.repositories.password;

import com.managemyvault.backend.models.password.PasswordAccessRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PasswordAccessRequestRepository extends JpaRepository<PasswordAccessRequest, UUID> {
    List<PasswordAccessRequest> findByPasswordId(UUID passwordId);
    List<PasswordAccessRequest> findByRequestedById(UUID userId);
    List<PasswordAccessRequest> findByStatus(String status);
}
