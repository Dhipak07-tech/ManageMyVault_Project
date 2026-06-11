package com.managemyvault.backend.repositories;

import com.managemyvault.backend.models.DocumentVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DocumentVersionRepository extends JpaRepository<DocumentVersion, UUID> {
    List<DocumentVersion> findByDocumentIdOrderByVersionNumberDesc(UUID documentId);
    DocumentVersion findTopByDocumentIdOrderByVersionNumberDesc(UUID documentId);
}
