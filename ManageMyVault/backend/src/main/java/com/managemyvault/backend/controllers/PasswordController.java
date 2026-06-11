package com.managemyvault.backend.controllers;

import com.managemyvault.backend.dto.password.PasswordDtos.*;
import com.managemyvault.backend.security.UserDetailsImpl;
import com.managemyvault.backend.services.password.PasswordService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/passwords")
public class PasswordController {

    @Autowired
    private PasswordService passwordService;

    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0];
    }

    @Autowired
    private com.managemyvault.backend.repositories.AccountRepository accountRepository;

    private UUID getDefaultAccountId() {
        return accountRepository.findAll().get(0).getId();
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<List<PasswordResponseDto>> getAllVisiblePasswords(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(required = false) List<UUID> orgIds) {
        return ResponseEntity.ok(passwordService.getAllVisiblePasswords(getDefaultAccountId(), userDetails.getId(), orgIds));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<PasswordResponseDto> createPassword(
            @Valid @RequestBody CreatePasswordRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(passwordService.createPassword(request, userDetails.getId(), getDefaultAccountId()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<PasswordResponseDto> getPassword(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(passwordService.getPassword(id, userDetails.getId()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<Void> deletePassword(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            HttpServletRequest httpRequest) {
        passwordService.deletePassword(id, userDetails.getId(), getClientIp(httpRequest), httpRequest.getHeader("User-Agent"));
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/request-access")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Void> requestAccess(
            @PathVariable UUID id,
            @RequestBody RequestAccessDto request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        passwordService.requestAccess(id, request.getReason(), userDetails.getId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<PasswordResponseDto> updatePassword(
            @PathVariable UUID id,
            @Valid @RequestBody UpdatePasswordRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(passwordService.updatePassword(id, request, userDetails.getId(), getClientIp(httpRequest), httpRequest.getHeader("User-Agent")));
    }

    @PostMapping("/{id}/reveal")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<RevealPasswordResponse> revealPassword(
            @PathVariable UUID id,
            @RequestBody(required = false) RevealRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            HttpServletRequest httpRequest) {
        RevealPasswordResponse res = passwordService.revealPassword(id, request, userDetails.getId(), getClientIp(httpRequest), httpRequest.getHeader("User-Agent"));
        return ResponseEntity.ok()
                .header("Cache-Control", "no-store")
                .body(res);
    }

    @PostMapping("/{id}/rotate")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<PasswordResponseDto> rotatePassword(
            @PathVariable UUID id,
            @RequestBody RotatePasswordRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(passwordService.rotatePassword(id, request, userDetails.getId(), getClientIp(httpRequest), httpRequest.getHeader("User-Agent")));
    }

    @PostMapping("/generate")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<GeneratePasswordResponse> generatePassword(
            @Valid @RequestBody GeneratePasswordRequest request) {
        return ResponseEntity.ok(passwordService.generatePassword(request));
    }

    @PostMapping("/{id}/share")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<ShareLinkResponse> createShareLink(
            @PathVariable UUID id,
            @Valid @RequestBody CreateShareLinkRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(passwordService.createShareLink(id, request, userDetails.getId(), getClientIp(httpRequest), httpRequest.getHeader("User-Agent")));
    }
}
