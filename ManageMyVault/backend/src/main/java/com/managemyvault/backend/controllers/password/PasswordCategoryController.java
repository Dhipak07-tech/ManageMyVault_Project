package com.managemyvault.backend.controllers.password;

import com.managemyvault.backend.dto.password.PasswordDtos.CreateCategoryRequest;
import com.managemyvault.backend.dto.password.PasswordDtos.PasswordCategoryDto;
import com.managemyvault.backend.services.password.PasswordCategoryService;
import com.managemyvault.backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/passwords/categories")
public class PasswordCategoryController {

    @Autowired
    private PasswordCategoryService categoryService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<List<PasswordCategoryDto>> getCategories(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(required = false) UUID orgId) {
        return ResponseEntity.ok(categoryService.getCategories(orgId, userDetails.getId()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PasswordCategoryDto> createCategory(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(required = false) UUID orgId,
            @RequestBody CreateCategoryRequest request) {
        return ResponseEntity.ok(categoryService.createCategory(orgId, request, userDetails.getId()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PasswordCategoryDto> updateCategory(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable UUID id,
            @RequestBody CreateCategoryRequest request) {
        return ResponseEntity.ok(categoryService.updateCategory(id, request, userDetails.getId()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCategory(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable UUID id) {
        categoryService.deleteCategory(id, userDetails.getId());
        return ResponseEntity.ok().build();
    }
}
