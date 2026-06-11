package com.managemyvault.backend.services.password;

import org.bouncycastle.crypto.digests.SHA256Digest;
import org.bouncycastle.crypto.generators.HKDFBytesGenerator;
import org.bouncycastle.crypto.params.HKDFParameters;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
public class EncryptionService {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_TAG_LENGTH = 128;
    private static final int GCM_IV_LENGTH = 12;

    @Value("${vault.encryption.master-key}")
    private String masterKeyBase64;

    public EncryptedValue encrypt(String plaintext, UUID recordId) {
        try {
            byte[] derivedKey = deriveKey(masterKeyBase64, recordId.toString());
            byte[] iv = generateRandomIv();
            
            SecretKeySpec keySpec = new SecretKeySpec(derivedKey, "AES");
            GCMParameterSpec paramSpec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, keySpec, paramSpec);
            byte[] encrypted = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));
            
            // encrypted includes auth tag appended at end by Java AES-GCM
            byte[] ciphertext = Arrays.copyOf(encrypted, encrypted.length - GCM_TAG_LENGTH / 8);
            byte[] authTag = Arrays.copyOfRange(encrypted, encrypted.length - GCM_TAG_LENGTH / 8, encrypted.length);
            
            return new EncryptedValue(
                Base64.getEncoder().encodeToString(ciphertext),
                Base64.getEncoder().encodeToString(iv),
                Base64.getEncoder().encodeToString(authTag)
            );
        } catch (Exception e) {
            throw new RuntimeException("Encryption failed", e);
        }
    }

    public String decrypt(EncryptedValue encryptedValue, UUID recordId) {
        try {
            byte[] derivedKey = deriveKey(masterKeyBase64, recordId.toString());
            byte[] iv = Base64.getDecoder().decode(encryptedValue.getIv());
            byte[] ciphertext = Base64.getDecoder().decode(encryptedValue.getCiphertext());
            byte[] authTag = Base64.getDecoder().decode(encryptedValue.getAuthTag());
            
            byte[] fullEncrypted = new byte[ciphertext.length + authTag.length];
            System.arraycopy(ciphertext, 0, fullEncrypted, 0, ciphertext.length);
            System.arraycopy(authTag, 0, fullEncrypted, ciphertext.length, authTag.length);
            
            SecretKeySpec keySpec = new SecretKeySpec(derivedKey, "AES");
            GCMParameterSpec paramSpec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, keySpec, paramSpec);
            byte[] decrypted = cipher.doFinal(fullEncrypted);
            
            return new String(decrypted, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Decryption failed. Data might be tampered or master key is wrong.", e);
        }
    }

    private byte[] deriveKey(String masterKeyBase64, String salt) {
        byte[] masterKey = Base64.getDecoder().decode(masterKeyBase64);
        HKDFBytesGenerator hkdf = new HKDFBytesGenerator(new SHA256Digest());
        hkdf.init(new HKDFParameters(masterKey, salt.getBytes(), "vault-password-key".getBytes()));
        byte[] derived = new byte[32];
        hkdf.generateBytes(derived, 0, 32);
        return derived;
    }

    private byte[] generateRandomIv() {
        byte[] iv = new byte[GCM_IV_LENGTH];
        new SecureRandom().nextBytes(iv);
        return iv;
    }

    public int calculateStrength(String password) {
        if (password == null || password.isEmpty()) return 0;
        int score = 0;
        if (password.length() >= 8)  score += 10;
        if (password.length() >= 12) score += 10;
        if (password.length() >= 16) score += 10;
        if (password.length() >= 20) score += 10;
        if (password.matches(".*[A-Z].*")) score += 10;
        if (password.matches(".*[a-z].*")) score += 10;
        if (password.matches(".*[0-9].*")) score += 10;
        if (password.matches(".*[^a-zA-Z0-9].*")) score += 15;
        if (!hasCommonPatterns(password)) score += 15;
        return Math.min(score, 100);
    }

    private boolean hasCommonPatterns(String password) {
        String lower = password.toLowerCase();
        List<String> common = List.of("password", "123456", "qwerty", "admin", "letmein", "welcome");
        return common.stream().anyMatch(lower::contains);
    }
}
