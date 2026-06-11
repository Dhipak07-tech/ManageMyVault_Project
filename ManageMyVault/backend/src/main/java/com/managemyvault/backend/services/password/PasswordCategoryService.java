package com.managemyvault.backend.services.password;

import com.managemyvault.backend.dto.password.PasswordDtos.CreateCategoryRequest;
import com.managemyvault.backend.dto.password.PasswordDtos.PasswordCategoryDto;
import com.managemyvault.backend.models.Organization;
import com.managemyvault.backend.models.password.PasswordCategory;
import com.managemyvault.backend.repositories.OrganizationRepository;
import com.managemyvault.backend.repositories.password.PasswordCategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class PasswordCategoryService {

    @Autowired private PasswordCategoryRepository categoryRepository;
    @Autowired private OrganizationRepository organizationRepository;

    public List<PasswordCategoryDto> getCategories(UUID orgId, UUID userId) {
        List<PasswordCategory> categories;
        if (orgId != null) {
            categories = categoryRepository.findByOrganizationId(orgId);
        } else {
            // Null orgId means global defaults, let's fetch them by orgId = null
            categories = categoryRepository.findByOrganizationId(null);
            
            // If empty, initialize the defaults
            if (categories.isEmpty()) {
                initializeDefaults();
                categories = categoryRepository.findByOrganizationId(null);
            }
        }
        return categories.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private void initializeDefaults() {
        List<String[]> defaultCats = Arrays.asList(
            new String[]{"Microsoft 365", "blue", "Cloud"},
            new String[]{"Azure", "blue", "Cloud"},
            new String[]{"AWS", "orange", "Cloud"},
            new String[]{"Google Workspace", "green", "Cloud"},
            new String[]{"Firewall", "red", "ShieldAlert"},
            new String[]{"VPN", "purple", "Network"},
            new String[]{"Server", "slate", "Server"},
            new String[]{"Database", "emerald", "Database"},
            new String[]{"Domain", "indigo", "Globe"},
            new String[]{"Backup", "yellow", "Save"},
            new String[]{"Networking", "slate", "Network"}
        );

        for (String[] cat : defaultCats) {
            PasswordCategory pc = new PasswordCategory();
            pc.setName(cat[0]);
            pc.setColor(cat[1]);
            pc.setIcon(cat[2]);
            pc.setDefault(true);
            pc.setRestrictedToRoles(new ArrayList<>());
            categoryRepository.save(pc);
        }
    }

    public PasswordCategoryDto createCategory(UUID orgId, CreateCategoryRequest req, UUID userId) {
        PasswordCategory category = new PasswordCategory();
        category.setName(req.getName());
        category.setColor(req.getColor());
        category.setIcon(req.getIcon());
        category.setRestrictedToRoles(req.getRestrictedToRoles() != null ? req.getRestrictedToRoles() : new ArrayList<>());
        
        if (orgId != null) {
            Organization org = organizationRepository.findById(orgId).orElseThrow(() -> new RuntimeException("Org not found"));
            category.setOrganization(org);
        }
        
        category = categoryRepository.save(category);
        return mapToDto(category);
    }

    public PasswordCategoryDto updateCategory(UUID id, CreateCategoryRequest req, UUID userId) {
        PasswordCategory category = categoryRepository.findById(id).orElseThrow();
        if (req.getName() != null) category.setName(req.getName());
        if (req.getColor() != null) category.setColor(req.getColor());
        if (req.getIcon() != null) category.setIcon(req.getIcon());
        if (req.getRestrictedToRoles() != null) category.setRestrictedToRoles(req.getRestrictedToRoles());
        
        category = categoryRepository.save(category);
        return mapToDto(category);
    }

    public void deleteCategory(UUID id, UUID userId) {
        PasswordCategory category = categoryRepository.findById(id).orElseThrow();
        categoryRepository.delete(category);
    }

    private PasswordCategoryDto mapToDto(PasswordCategory category) {
        return PasswordCategoryDto.builder()
                .id(category.getId())
                .name(category.getName())
                .color(category.getColor())
                .icon(category.getIcon())
                .restrictedToRoles(category.getRestrictedToRoles())
                .isDefault(category.isDefault())
                .build();
    }
}
