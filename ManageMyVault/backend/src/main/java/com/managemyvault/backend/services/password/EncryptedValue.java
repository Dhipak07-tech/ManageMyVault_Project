package com.managemyvault.backend.services.password;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EncryptedValue {
    private String ciphertext;
    private String iv;
    private String authTag;
}
