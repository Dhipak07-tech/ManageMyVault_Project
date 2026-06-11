package com.managemyvault.backend.services;

import com.managemyvault.backend.dto.GlobalSearchResultDto;
import com.managemyvault.backend.models.Organization;
import com.managemyvault.backend.models.Password;
import com.managemyvault.backend.repositories.OrganizationRepository;
import com.managemyvault.backend.repositories.PasswordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class SearchService {

    @Autowired private OrganizationRepository organizationRepository;
    @Autowired private PasswordRepository passwordRepository;

    public void indexAsset(com.managemyvault.backend.models.Asset asset) {
        // Disabled temporarily for booting up
    }

    public void deleteAssetFromIndex(String assetId) {
        // Disabled temporarily
    }

    public List<GlobalSearchResultDto> globalSearch(String query) {
        List<GlobalSearchResultDto> results = new ArrayList<>();
        if (query == null || query.trim().isEmpty()) {
            return results;
        }

        String search = query.toLowerCase();

        // 1. Search Organizations
        List<Organization> orgs = organizationRepository.findAll(); // Simplified for demo
        for (Organization org : orgs) {
            if (org.getName().toLowerCase().contains(search)) {
                results.add(GlobalSearchResultDto.builder()
                        .id(org.getId())
                        .name(org.getName())
                        .assetType("Organization")
                        .orgName(org.getName())
                        .matchSnippet("Matched Organization Name")
                        .build());
            }
        }

        // 2. Search Passwords
        List<Password> passwords = passwordRepository.findAll(); // In reality, filter by access and query
        for (Password pwd : passwords) {
            boolean matchesName = pwd.getName().toLowerCase().contains(search);
            boolean matchesUsername = pwd.getUsername() != null && pwd.getUsername().toLowerCase().contains(search);
            boolean matchesUrl = pwd.getUrl() != null && pwd.getUrl().toLowerCase().contains(search);
            
            if (matchesName || matchesUsername || matchesUrl) {
                String snippet = matchesName ? "Matched Name" : (matchesUsername ? "Matched Username: " + pwd.getUsername() : "Matched URL: " + pwd.getUrl());
                String orgName = pwd.getOrganization() != null ? pwd.getOrganization().getName() : "Personal";
                results.add(GlobalSearchResultDto.builder()
                        .id(pwd.getId())
                        .name(pwd.getName())
                        .assetType("Password")
                        .orgName(orgName)
                        .matchSnippet(snippet)
                        .build());
            }
        }

        // We can add logic for Documents and Assets later if repositories exist.

        // Cap results
        if (results.size() > 50) {
            return results.subList(0, 50);
        }
        return results;
    }
}
