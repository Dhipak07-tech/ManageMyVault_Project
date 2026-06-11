package com.managemyvault.backend.controllers;

import com.managemyvault.backend.models.Document;
import com.managemyvault.backend.models.DocumentVersion;
import com.managemyvault.backend.payload.request.DocumentRequest;
import com.managemyvault.backend.services.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    @GetMapping("/org/{orgId}")
    public ResponseEntity<List<Document>> getDocumentsByOrg(@PathVariable UUID orgId) {
        return ResponseEntity.ok(documentService.getDocumentsByOrganization(orgId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Document> getDocument(@PathVariable UUID id) {
        return ResponseEntity.ok(documentService.getDocumentById(id));
    }

    @PostMapping
    public ResponseEntity<Document> createDocument(@RequestBody DocumentRequest request) {
        return ResponseEntity.ok(documentService.createDocument(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Document> updateDocument(@PathVariable UUID id, @RequestBody DocumentRequest request) {
        return ResponseEntity.ok(documentService.updateDocument(id, request));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<DocumentVersion>> getDocumentHistory(@PathVariable UUID id) {
        return ResponseEntity.ok(documentService.getDocumentHistory(id));
    }
}
