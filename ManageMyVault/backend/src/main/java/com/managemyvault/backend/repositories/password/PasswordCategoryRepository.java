package com.managemyvault.backend.repositories.password;

import com.managemyvault.backend.models.password.PasswordCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PasswordCategoryRepository extends JpaRepository<PasswordCategory, UUID> {
    List<PasswordCategory> findByOrganizationId(UUID orgId);
    List<PasswordCategory> findByOrganizationIdAndIsDefaultTrue(UUID orgId);
}
