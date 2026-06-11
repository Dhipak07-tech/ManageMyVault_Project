package com.managemyvault.backend.controllers.password;

import com.managemyvault.backend.dto.password.PasswordDtos.CreatePasswordLinkRequest;
import com.managemyvault.backend.dto.password.PasswordDtos.PasswordLinkDto;
import com.managemyvault.backend.dto.password.PasswordDtos.PasswordResponseDto;
import com.managemyvault.backend.models.password.PasswordLink;
import com.managemyvault.backend.services.password.PasswordLinkService;
import com.managemyvault.backend.security.UserDetailsImpl;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/passwords")
public class PasswordLinkController {

    @Autowired
    private PasswordLinkService passwordLinkService;

    @PostMapping("/{id}/links")
    public ResponseEntity<PasswordLinkDto> linkEntity(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable UUID id,
            @RequestBody CreatePasswordLinkRequest request) {
        return ResponseEntity.ok(passwordLinkService.linkEntity(id, request, userDetails.getId()));
    }

    @DeleteMapping("/{id}/links/{entityType}/{entityId}")
    public ResponseEntity<Void> unlinkEntity(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable UUID id,
            @PathVariable String entityType,
            @PathVariable UUID entityId) {
        passwordLinkService.unlinkEntity(id, entityType, entityId, userDetails.getId());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/links")
    public ResponseEntity<List<PasswordLinkDto>> getPasswordLinks(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable UUID id) {
        return ResponseEntity.ok(passwordLinkService.getPasswordLinks(id, userDetails.getId()));
    }

    @GetMapping("/links/{entityType}/{entityId}")
    public ResponseEntity<List<PasswordResponseDto>> getLinkedPasswords(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable String entityType,
            @PathVariable UUID entityId) {
        return ResponseEntity.ok(passwordLinkService.getLinkedPasswords(entityType, entityId, userDetails.getId()));
    }
}
