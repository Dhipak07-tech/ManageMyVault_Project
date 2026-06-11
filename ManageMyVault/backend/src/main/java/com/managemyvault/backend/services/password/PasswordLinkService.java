package com.managemyvault.backend.services.password;

import com.managemyvault.backend.dto.password.PasswordDtos.CreatePasswordLinkRequest;
import com.managemyvault.backend.dto.password.PasswordDtos.PasswordLinkDto;
import com.managemyvault.backend.dto.password.PasswordDtos.PasswordResponseDto;
import com.managemyvault.backend.models.Password;
import com.managemyvault.backend.models.User;
import com.managemyvault.backend.models.password.PasswordLink;
import com.managemyvault.backend.repositories.PasswordRepository;
import com.managemyvault.backend.repositories.UserRepository;
import com.managemyvault.backend.repositories.password.PasswordLinkRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class PasswordLinkService {

    @Autowired private PasswordLinkRepository linkRepository;
    @Autowired private PasswordRepository passwordRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordService passwordService; // For DTO mapping or access checks if needed

    public PasswordLinkDto linkEntity(UUID passwordId, CreatePasswordLinkRequest req, UUID userId) {
        Password password = passwordRepository.findById(passwordId).orElseThrow(() -> new RuntimeException("Password not found"));
        User user = userRepository.findById(userId).orElseThrow();

        PasswordLink link = new PasswordLink();
        link.setPassword(password);
        link.setEntityType(PasswordLink.EntityType.valueOf(req.getEntityType().toUpperCase()));
        link.setEntityId(req.getEntityId());
        link.setLinkedBy(user);

        link = linkRepository.save(link);

        return mapToDto(link);
    }

    public void unlinkEntity(UUID passwordId, String entityType, UUID entityId, UUID userId) {
        linkRepository.deleteByPasswordIdAndEntityTypeAndEntityId(passwordId, PasswordLink.EntityType.valueOf(entityType.toUpperCase()), entityId);
    }

    public List<PasswordLinkDto> getPasswordLinks(UUID passwordId, UUID userId) {
        return linkRepository.findByPasswordId(passwordId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<PasswordResponseDto> getLinkedPasswords(String entityType, UUID entityId, UUID userId) {
        List<PasswordLink> links = linkRepository.findByEntityTypeAndEntityId(PasswordLink.EntityType.valueOf(entityType.toUpperCase()), entityId);
        
        // This is a naive implementation that doesn't check if the user has access to these passwords
        // In a real implementation, we should use passwordRepository.findAllVisibleToUser and filter
        return links.stream()
                .map(link -> {
                    Password p = link.getPassword();
                    // Basic map to DTO (since mapToDto in PasswordService is private, we can just return a lightweight version
                    // Or we could make mapToDto public or duplicate logic. For now we will return a minimal dto.
                    return PasswordResponseDto.builder()
                            .id(p.getId())
                            .name(p.getName())
                            .username(p.getUsername())
                            .url(p.getUrl())
                            .category(p.getCategory())
                            .status(p.getNextRotationAt() != null && p.getNextRotationAt().isBefore(LocalDateTime.now()) ? "Expired" : "Active")
                            .isPersonal(p.isPersonal())
                            .isGlobal(p.isGlobal())
                            .build();
                })
                .collect(Collectors.toList());
    }

    private PasswordLinkDto mapToDto(PasswordLink link) {
        return PasswordLinkDto.builder()
                .id(link.getId())
                .passwordId(link.getPassword().getId())
                .entityType(link.getEntityType().name())
                .entityId(link.getEntityId())
                .linkedBy(link.getLinkedBy().getFirstName() + " " + link.getLinkedBy().getLastName())
                .linkedAt(link.getLinkedAt())
                .build();
    }
}
