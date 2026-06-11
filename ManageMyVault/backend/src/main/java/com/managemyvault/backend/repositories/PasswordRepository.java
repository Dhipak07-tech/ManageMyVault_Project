package com.managemyvault.backend.repositories;

import com.managemyvault.backend.models.Password;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PasswordRepository extends JpaRepository<Password, UUID> {
    
    // Find all passwords for an org that are not deleted
    @Query("SELECT p FROM Password p WHERE p.organization.id = :orgId AND p.deletedAt IS NULL")
    List<Password> findByOrganizationIdAndDeletedAtIsNull(@Param("orgId") UUID orgId);

    // Find all personal passwords for a user
    @Query("SELECT p FROM Password p WHERE p.createdBy.id = :userId AND p.isPersonal = true AND p.deletedAt IS NULL")
    List<Password> findPersonalPasswordsByUserId(@Param("userId") UUID userId);

    // Find all global passwords for an account
    @Query("SELECT p FROM Password p WHERE p.account.id = :accountId AND p.isGlobal = true AND p.deletedAt IS NULL")
    List<Password> findGlobalPasswordsByAccountId(@Param("accountId") UUID accountId);

    // Find favourite passwords for an account (since is_favourite is on the password, though usually it's per-user. The schema has is_favourite on the password itself)
    @Query("SELECT p FROM Password p WHERE p.account.id = :accountId AND p.isFavourite = true AND p.deletedAt IS NULL")
    List<Password> findFavouritesByAccountId(@Param("accountId") UUID accountId);

    // Find all passwords visible to a user across their orgs, global, and personal
    @Query("SELECT p FROM Password p WHERE p.account.id = :accountId AND p.deletedAt IS NULL AND (p.isGlobal = true OR (p.isPersonal = true AND p.createdBy.id = :userId) OR p.organization.id IN :orgIds)")
    List<Password> findAllVisibleToUser(@Param("accountId") UUID accountId, @Param("userId") UUID userId, @Param("orgIds") List<UUID> orgIds);
}
