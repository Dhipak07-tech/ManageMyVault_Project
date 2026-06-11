package com.managemyvault.backend.services.password;

import com.managemyvault.backend.dto.password.PasswordDtos.*;
import com.managemyvault.backend.models.Account;
import com.managemyvault.backend.models.Organization;
import com.managemyvault.backend.models.Password;
import com.managemyvault.backend.models.User;
import com.managemyvault.backend.models.password.PasswordAccessLog;
import com.managemyvault.backend.models.password.PasswordHistory;
import com.managemyvault.backend.models.password.PasswordShareLink;
import com.managemyvault.backend.repositories.AccountRepository;
import com.managemyvault.backend.repositories.OrganizationRepository;
import com.managemyvault.backend.repositories.PasswordRepository;
import com.managemyvault.backend.models.password.PasswordAccessRequest;
import com.managemyvault.backend.repositories.UserRepository;
import com.managemyvault.backend.repositories.password.PasswordAccessRequestRepository;
import com.managemyvault.backend.repositories.password.PasswordAccessLogRepository;
import com.managemyvault.backend.repositories.password.PasswordFolderRepository;
import com.managemyvault.backend.repositories.password.PasswordHistoryRepository;
import com.managemyvault.backend.repositories.password.PasswordShareLinkRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class PasswordService {

    @Autowired private PasswordRepository passwordRepository;
    @Autowired private PasswordHistoryRepository historyRepository;
    @Autowired private PasswordAccessLogRepository accessLogRepository;
    @Autowired private PasswordAccessRequestRepository accessRequestRepository;
    @Autowired private PasswordFolderRepository folderRepository;
    @Autowired private OrganizationRepository organizationRepository;
    @Autowired private AccountRepository accountRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private EncryptionService encryptionService;
    @jakarta.persistence.PersistenceContext
    private jakarta.persistence.EntityManager entityManager;

    public PasswordResponseDto createPassword(CreatePasswordRequest req, UUID userId, UUID accountId) {
        User user = userRepository.findById(userId).orElseThrow();
        Account account = accountRepository.findById(accountId).orElseThrow();

        Organization org = null;
        if (req.getOrgId() != null) {
            org = organizationRepository.findById(req.getOrgId()).orElseThrow();
        }

        Password password = Password.builder()
                .account(account)
                .organization(org)
                .name(req.getName())
                .username(req.getUsername())
                .url(req.getUrl())
                .tags(req.getTags() != null ? req.getTags() : new ArrayList<>())
                .category(req.getCategory())
                .isPersonal(req.isPersonal())
                .isGlobal(req.isGlobal())
                .isFavourite(req.isFavourite())
                .passwordStrength(encryptionService.calculateStrength(req.getPassword()))
                .rotationIntervalDays(req.getRotationIntervalDays())
                .autoRotateEnabled(req.isAutoRotateEnabled())
                .restrictedToRoles(req.getRestrictedToRoles() != null ? req.getRestrictedToRoles() : new ArrayList<>())
                .requireReason(req.isRequireReason())
                .createdBy(user)
                .build();
        
        if (req.getRotationIntervalDays() != null) {
            password.setNextRotationAt(LocalDateTime.now().plusDays(req.getRotationIntervalDays()));
        }

        if (req.getFolderId() != null) {
            password.setFolder(folderRepository.findById(req.getFolderId()).orElseThrow());
        }

        // Generate ID early for key derivation
        password.setId(UUID.randomUUID());

        EncryptedValue encryptedPassword = encryptionService.encrypt(req.getPassword(), password.getId());
        password.setPasswordEncrypted(encryptedPassword.getCiphertext());
        password.setPasswordIv(encryptedPassword.getIv());
        password.setPasswordTag(encryptedPassword.getAuthTag());

        if (req.getNotes() != null && !req.getNotes().isEmpty()) {
            EncryptedValue encryptedNotes = encryptionService.encrypt(req.getNotes(), password.getId());
            password.setNotesEncrypted(encryptedNotes.getCiphertext());
            password.setNotesIv(encryptedNotes.getIv());
            password.setNotesTag(encryptedNotes.getAuthTag());
        }

        if (req.getOtpSecret() != null && !req.getOtpSecret().isEmpty()) {
            EncryptedValue encryptedOtp = encryptionService.encrypt(req.getOtpSecret(), password.getId());
            password.setOtpSecretEncrypted(encryptedOtp.getCiphertext());
            password.setOtpIv(encryptedOtp.getIv());
            password.setOtpTag(encryptedOtp.getAuthTag());
        }

        entityManager.persist(password);
        entityManager.flush();

        // Save history
        PasswordHistory history = PasswordHistory.builder()
                .password(password)
                .passwordEncrypted(password.getPasswordEncrypted())
                .passwordIv(password.getPasswordIv())
                .passwordTag(password.getPasswordTag())
                .changedBy(user)
                .changeReason("Initial creation")
                .build();
        historyRepository.save(history);

        // Log access
        logAccess(password, user, "CREATE", null, null, null, null);

        return mapToDto(password);
    }

    public RevealPasswordResponse revealPassword(UUID id, RevealRequest req, UUID userId, String ipAddress, String userAgent) {
        Password password = passwordRepository.findById(id).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();

        if (password.isRequireReason() && (req == null || req.getReason() == null || req.getReason().trim().isEmpty())) {
            throw new IllegalArgumentException("Reason is required to reveal this password");
        }

        String reason = req != null ? req.getReason() : null;
        logAccess(password, user, "REVEAL", reason, ipAddress, userAgent, null);

        String decryptedPassword = encryptionService.decrypt(new EncryptedValue(password.getPasswordEncrypted(), password.getPasswordIv(), password.getPasswordTag()), password.getId());
        String decryptedNotes = null;
        if (password.getNotesEncrypted() != null) {
            decryptedNotes = encryptionService.decrypt(new EncryptedValue(password.getNotesEncrypted(), password.getNotesIv(), password.getNotesTag()), password.getId());
        }
        String decryptedOtp = null;
        if (password.getOtpSecretEncrypted() != null) {
            decryptedOtp = encryptionService.decrypt(new EncryptedValue(password.getOtpSecretEncrypted(), password.getOtpIv(), password.getOtpTag()), password.getId());
        }

        return new RevealPasswordResponse(decryptedPassword, decryptedNotes, decryptedOtp, 30);
    }

    private void logAccess(Password password, User user, String action, String reason, String ip, String userAgent, UUID shareLinkId) {
        PasswordAccessLog log = PasswordAccessLog.builder()
                .password(password)
                .accessedBy(user)
                .action(action)
                .reason(reason)
                .ipAddress(ip)
                .userAgent(userAgent)
                .build();
        accessLogRepository.save(log);
    }

    public PasswordResponseDto getPassword(UUID id, UUID userId) {
        Password password = passwordRepository.findById(id).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();
        logAccess(password, user, "VIEW_METADATA", null, null, null, null);
        return mapToDto(password);
    }

    public void deletePassword(UUID id, UUID userId, String ipAddress, String userAgent) {
        Password password = passwordRepository.findById(id).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();
        logAccess(password, user, "DELETE", null, ipAddress, userAgent, null);
        passwordRepository.delete(password);
    }

    public void requestAccess(UUID id, String reason, UUID userId) {
        Password password = passwordRepository.findById(id).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();
        
        PasswordAccessRequest request = PasswordAccessRequest.builder()
                .password(password)
                .requestedBy(user)
                .reason(reason)
                .status("PENDING")
                .build();
        accessRequestRepository.save(request);
        logAccess(password, user, "REQUEST_ACCESS", reason, null, null, null);
    }

    public List<PasswordResponseDto> getAllVisiblePasswords(UUID accountId, UUID userId, List<UUID> orgIds) {
        return passwordRepository.findAllVisibleToUser(accountId, userId, orgIds)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public PasswordResponseDto updatePassword(UUID id, UpdatePasswordRequest req, UUID userId, String ipAddress, String userAgent) {
        Password password = passwordRepository.findById(id).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();

        boolean isPasswordChanged = req.getPassword() != null && !req.getPassword().isEmpty();

        if (isPasswordChanged) {
            // Save current to history
            PasswordHistory history = PasswordHistory.builder()
                    .password(password)
                    .passwordEncrypted(password.getPasswordEncrypted())
                    .passwordIv(password.getPasswordIv())
                    .passwordTag(password.getPasswordTag())
                    .changedBy(user)
                    .changeReason(req.getUpdateReason() != null ? req.getUpdateReason() : "Password updated")
                    .build();
            historyRepository.save(history);

            EncryptedValue encryptedPassword = encryptionService.encrypt(req.getPassword(), password.getId());
            password.setPasswordEncrypted(encryptedPassword.getCiphertext());
            password.setPasswordIv(encryptedPassword.getIv());
            password.setPasswordTag(encryptedPassword.getAuthTag());
            password.setPasswordStrength(encryptionService.calculateStrength(req.getPassword()));
            password.setLastRotatedAt(LocalDateTime.now());
            if (password.getRotationIntervalDays() != null) {
                password.setNextRotationAt(LocalDateTime.now().plusDays(password.getRotationIntervalDays()));
            }
            password.setRotationReminderSent(false);
        }

        if (req.getName() != null) password.setName(req.getName());
        if (req.getUsername() != null) password.setUsername(req.getUsername());
        if (req.getUrl() != null) password.setUrl(req.getUrl());
        if (req.getTags() != null) password.setTags(req.getTags());
        if (req.getCategory() != null) password.setCategory(req.getCategory());
        if (req.getIsPersonal() != null) password.setPersonal(req.getIsPersonal());
        if (req.getIsGlobal() != null) password.setGlobal(req.getIsGlobal());
        if (req.getIsFavourite() != null) password.setFavourite(req.getIsFavourite());
        if (req.getRotationIntervalDays() != null) {
            password.setRotationIntervalDays(req.getRotationIntervalDays());
            password.setNextRotationAt(LocalDateTime.now().plusDays(req.getRotationIntervalDays()));
        }
        if (req.getAutoRotateEnabled() != null) password.setAutoRotateEnabled(req.getAutoRotateEnabled());
        if (req.getRestrictedToRoles() != null) password.setRestrictedToRoles(req.getRestrictedToRoles());
        if (req.getRequireReason() != null) password.setRequireReason(req.getRequireReason());

        if (req.getFolderId() != null) {
            password.setFolder(folderRepository.findById(req.getFolderId()).orElseThrow());
        }

        if (req.getNotes() != null) {
            if (req.getNotes().isEmpty()) {
                password.setNotesEncrypted(null);
                password.setNotesIv(null);
                password.setNotesTag(null);
            } else {
                EncryptedValue encryptedNotes = encryptionService.encrypt(req.getNotes(), password.getId());
                password.setNotesEncrypted(encryptedNotes.getCiphertext());
                password.setNotesIv(encryptedNotes.getIv());
                password.setNotesTag(encryptedNotes.getAuthTag());
            }
        }

        password.setUpdatedBy(user);
        password = passwordRepository.save(password);

        logAccess(password, user, "UPDATE", req.getUpdateReason(), ipAddress, userAgent, null);

        return mapToDto(password);
    }

    public PasswordResponseDto rotatePassword(UUID id, RotatePasswordRequest req, UUID userId, String ipAddress, String userAgent) {
        UpdatePasswordRequest updateReq = UpdatePasswordRequest.builder()
                .password(req.getNewPassword() != null ? req.getNewPassword() : generatePassword(new GeneratePasswordRequest()).getPasswords().get(0).getValue())
                .updateReason("Manual password rotation")
                .build();
        
        return updatePassword(id, updateReq, userId, ipAddress, userAgent);
    }

    public GeneratePasswordResponse generatePassword(GeneratePasswordRequest req) {
        List<GeneratedPassword> results = new ArrayList<>();
        java.security.SecureRandom random = new java.security.SecureRandom();
        
        String upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        String lower = "abcdefghijklmnopqrstuvwxyz";
        String num = "0123456789";
        String sym = "!@#$%^&*()-_=+[]{}|;:,.<>?/";
        String ambiguous = "0OlI1";
        
        StringBuilder pool = new StringBuilder();
        if (req.isUppercase()) pool.append(upper);
        if (req.isLowercase()) pool.append(lower);
        if (req.isNumbers()) pool.append(num);
        if (req.isSymbols()) pool.append(sym);
        
        String finalPool = pool.toString();
        if (req.isExcludeAmbiguous()) {
            for (char c : ambiguous.toCharArray()) {
                finalPool = finalPool.replace(String.valueOf(c), "");
            }
        }
        if (req.getCustomExcludeChars() != null) {
            for (char c : req.getCustomExcludeChars().toCharArray()) {
                finalPool = finalPool.replace(String.valueOf(c), "");
            }
        }
        
        if (finalPool.isEmpty()) {
            finalPool = lower; // fallback
        }

        for (int i = 0; i < req.getCount(); i++) {
            StringBuilder pwd = new StringBuilder();
            for (int j = 0; j < req.getLength(); j++) {
                pwd.append(finalPool.charAt(random.nextInt(finalPool.length())));
            }
            results.add(new GeneratedPassword(pwd.toString(), encryptionService.calculateStrength(pwd.toString())));
        }
        return new GeneratePasswordResponse(results);
    }

    @Autowired private PasswordShareLinkRepository shareLinkRepository;

    public ShareLinkResponse createShareLink(UUID passwordId, CreateShareLinkRequest req, UUID userId, String ipAddress, String userAgent) {
        Password password = passwordRepository.findById(passwordId).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();

        java.security.SecureRandom random = new java.security.SecureRandom();
        byte[] tokenBytes = new byte[32];
        random.nextBytes(tokenBytes);
        String rawToken = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
        
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = md.digest(rawToken.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            String tokenHash = java.util.Base64.getEncoder().encodeToString(hashBytes);

            String rawPin = null;
            String pinHash = null;
            if (req.isRequirePin()) {
                rawPin = String.format("%06d", random.nextInt(1000000));
                pinHash = org.springframework.security.crypto.bcrypt.BCrypt.hashpw(rawPin, org.springframework.security.crypto.bcrypt.BCrypt.gensalt());
            }

            LocalDateTime expiresAt = req.getExpiryHours() != null ? LocalDateTime.now().plusHours(req.getExpiryHours()) : null;

            PasswordShareLink link = PasswordShareLink.builder()
                    .password(password)
                    .token(UUID.randomUUID().toString()) // placeholder for unique constraint, not the real token
                    .tokenHash(tokenHash)
                    .createdBy(user)
                    .label(req.getLabel())
                    .recipientEmail(req.getRecipientEmail())
                    .expiresAt(expiresAt)
                    .maxViews(req.getMaxViews())
                    .requirePin(req.isRequirePin())
                    .pinHash(pinHash)
                    .ipWhitelist(req.getIpWhitelist())
                    .build();
            
            link = shareLinkRepository.save(link);

            logAccess(password, user, "SHARE_CREATE", null, ipAddress, userAgent, link.getId());

            return ShareLinkResponse.builder()
                    .linkId(link.getId())
                    .token(rawToken) // Only returned once!
                    .pin(rawPin)     // Only returned once!
                    .shareUrl("/share/" + rawToken)
                    .expiresAt(expiresAt)
                    .maxViews(req.getMaxViews())
                    .build();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate share link", e);
        }
    }

    public SharedPasswordResponse accessShareLink(String token, String pin, String ipAddress, String userAgent) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = md.digest(token.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            String tokenHash = java.util.Base64.getEncoder().encodeToString(hashBytes);

            PasswordShareLink link = shareLinkRepository.findByTokenHash(tokenHash)
                    .orElseThrow(() -> new RuntimeException("Invalid or expired link"));

            if (!link.isActive()) {
                throw new RuntimeException("Link is no longer active");
            }
            if (link.getExpiresAt() != null && link.getExpiresAt().isBefore(LocalDateTime.now())) {
                link.setActive(false);
                shareLinkRepository.save(link);
                throw new RuntimeException("Link has expired");
            }
            if (link.getMaxViews() != null && link.getViewCount() >= link.getMaxViews()) {
                link.setActive(false);
                shareLinkRepository.save(link);
                throw new RuntimeException("Maximum views reached");
            }
            if (link.getIpWhitelist() != null && !link.getIpWhitelist().isEmpty()) {
                if (!link.getIpWhitelist().contains(ipAddress)) {
                    throw new RuntimeException("IP address not whitelisted");
                }
            }
            if (link.isRequirePin()) {
                if (link.getPinAttempts() >= 5) {
                    link.setActive(false);
                    shareLinkRepository.save(link);
                    throw new RuntimeException("Link locked due to too many failed PIN attempts");
                }
                if (pin == null || !org.springframework.security.crypto.bcrypt.BCrypt.checkpw(pin, link.getPinHash())) {
                    link.setPinAttempts(link.getPinAttempts() + 1);
                    shareLinkRepository.save(link);
                    throw new RuntimeException("Invalid PIN");
                }
            }

            link.setViewCount(link.getViewCount() + 1);
            if (link.getMaxViews() != null && link.getViewCount() >= link.getMaxViews()) {
                link.setActive(false);
            }
            link.setLastAccessedAt(LocalDateTime.now());
            link.setLastAccessedIp(ipAddress);
            shareLinkRepository.save(link);

            Password password = link.getPassword();
            logAccess(password, null, "SHARE_ACCESS", null, ipAddress, userAgent, link.getId());

            String decryptedPassword = encryptionService.decrypt(new EncryptedValue(password.getPasswordEncrypted(), password.getPasswordIv(), password.getPasswordTag()), password.getId());
            String decryptedNotes = null;
            if (password.getNotesEncrypted() != null) {
                decryptedNotes = encryptionService.decrypt(new EncryptedValue(password.getNotesEncrypted(), password.getNotesIv(), password.getNotesTag()), password.getId());
            }

            return SharedPasswordResponse.builder()
                    .name(password.getName())
                    .username(password.getUsername())
                    .url(password.getUrl())
                    .value(decryptedPassword)
                    .notes(decryptedNotes)
                    .expiresInSeconds(300) // 5 minutes frontend timeout
                    .build();

        } catch (Exception e) {
            throw new RuntimeException(e.getMessage());
        }
    }

    private PasswordResponseDto mapToDto(Password p) {
        String status = "Active";
        if (p.isArchived()) {
            status = "Archived";
        } else if (p.getNextRotationAt() != null && p.getNextRotationAt().isBefore(LocalDateTime.now())) {
            status = "Expired";
        } else if (p.getNextRotationAt() != null && p.getNextRotationAt().isBefore(LocalDateTime.now().plusDays(7))) {
            status = "Expiring Soon";
        }

        List<String> linkedAssets = new ArrayList<>();
        if (p.getAsset() != null) {
            linkedAssets.add(p.getAsset().getName());
        }

        String ownerName = null;
        if (p.getCreatedBy() != null) {
            ownerName = p.getCreatedBy().getFirstName() + " " + p.getCreatedBy().getLastName();
        }

        return PasswordResponseDto.builder()
                .id(p.getId())
                .accountId(p.getAccount() != null ? p.getAccount().getId() : null)
                .orgId(p.getOrganization() != null ? p.getOrganization().getId() : null)
                .orgName(p.getOrganization() != null ? p.getOrganization().getName() : null)
                .folderId(p.getFolder() != null ? p.getFolder().getId() : null)
                .name(p.getName())
                .username(p.getUsername())
                .url(p.getUrl())
                .tags(p.getTags())
                .category(p.getCategory())
                .passwordStrength(p.getPasswordStrength())
                .isPersonal(p.isPersonal())
                .isGlobal(p.isGlobal())
                .isFavourite(p.isFavourite())
                .isArchived(p.isArchived())
                .lastRotatedAt(p.getLastRotatedAt())
                .rotationIntervalDays(p.getRotationIntervalDays())
                .nextRotationAt(p.getNextRotationAt())
                .autoRotateEnabled(p.isAutoRotateEnabled())
                .requireReason(p.isRequireReason())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .hasNotes(p.getNotesEncrypted() != null)
                .hasOtp(p.getOtpSecretEncrypted() != null)
                .ownerName(ownerName)
                .linkedAssets(linkedAssets)
                .status(status)
                .build();
    }
}
