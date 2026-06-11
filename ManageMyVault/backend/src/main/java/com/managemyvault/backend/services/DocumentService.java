package com.managemyvault.backend.services;

import com.managemyvault.backend.models.Document;
import com.managemyvault.backend.models.DocumentVersion;
import com.managemyvault.backend.models.Organization;
import com.managemyvault.backend.payload.request.DocumentRequest;
import com.managemyvault.backend.repositories.DocumentRepository;
import com.managemyvault.backend.repositories.DocumentVersionRepository;
import com.managemyvault.backend.repositories.OrganizationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class DocumentService {

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private DocumentVersionRepository versionRepository;

    @Autowired
    private OrganizationRepository orgRepository;

    public List<Document> getDocumentsByOrganization(UUID orgId) {
        return documentRepository.findByOrganizationId(orgId);
    }

    public Document getDocumentById(UUID docId) {
        return documentRepository.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));
    }

    public Document createDocument(DocumentRequest request) {
        Organization org = orgRepository.findById(request.getOrgId())
                .orElseThrow(() -> new RuntimeException("Organization not found"));

        Document doc = Document.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .contentText(request.getContentText())
                .tags(request.getTags())
                .isTemplate(request.isTemplate())
                .organization(org)
                .build();

        doc = documentRepository.save(doc);

        // Create V1
        createVersion(doc, 1, request.getContent());

        return doc;
    }

    public Document updateDocument(UUID docId, DocumentRequest request) {
        Document doc = documentRepository.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        if (request.getTitle() != null) doc.setTitle(request.getTitle());
        if (request.getContent() != null) {
            doc.setContent(request.getContent());
            doc.setContentText(request.getContentText());

            DocumentVersion lastVer = versionRepository.findTopByDocumentIdOrderByVersionNumberDesc(docId);
            int newVerNum = (lastVer != null) ? lastVer.getVersionNumber() + 1 : 1;
            createVersion(doc, newVerNum, request.getContent());
        }
        if (request.getTags() != null) doc.setTags(request.getTags());

        return documentRepository.save(doc);
    }

    private void createVersion(Document doc, int versionNumber, String content) {
        DocumentVersion version = DocumentVersion.builder()
                .document(doc)
                .versionNumber(versionNumber)
                .content(content)
                .build();
        versionRepository.save(version);
    }

    public List<DocumentVersion> getDocumentHistory(UUID docId) {
        return versionRepository.findByDocumentIdOrderByVersionNumberDesc(docId);
    }
}
