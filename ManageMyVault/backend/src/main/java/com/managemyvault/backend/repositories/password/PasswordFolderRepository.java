package com.managemyvault.backend.repositories.password;

import com.managemyvault.backend.models.password.PasswordFolder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PasswordFolderRepository extends JpaRepository<PasswordFolder, UUID> {
    List<PasswordFolder> findByAccountIdAndOrganizationIdIsNull(UUID accountId);
    List<PasswordFolder> findByOrganizationId(UUID orgId);
}
