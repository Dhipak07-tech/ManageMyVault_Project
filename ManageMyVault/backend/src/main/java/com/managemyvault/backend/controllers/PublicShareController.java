package com.managemyvault.backend.controllers;

import com.managemyvault.backend.dto.password.PasswordDtos.ShareAccessRequest;
import com.managemyvault.backend.dto.password.PasswordDtos.SharedPasswordResponse;
import com.managemyvault.backend.services.password.PasswordService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/share")
public class PublicShareController {

    @Autowired
    private PasswordService passwordService;

    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0];
    }

    @PostMapping("/{token}")
    public ResponseEntity<SharedPasswordResponse> accessShareLink(
            @PathVariable String token,
            @RequestBody(required = false) ShareAccessRequest request,
            HttpServletRequest httpRequest) {
        
        String pin = request != null ? request.getPin() : null;
        SharedPasswordResponse response = passwordService.accessShareLink(
                token, 
                pin, 
                getClientIp(httpRequest), 
                httpRequest.getHeader("User-Agent")
        );

        return ResponseEntity.ok()
                .header("Cache-Control", "no-store")
                .body(response);
    }
}
