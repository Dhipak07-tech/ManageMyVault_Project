package com.managemyvault.backend.seeder;

import com.managemyvault.backend.models.*;
import com.managemyvault.backend.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Component
public class DatabaseSeeder {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private OrganizationRepository orgRepository;

    @Autowired
    private AssetTypeRepository assetTypeRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void seedDatabase() {
        if (accountRepository.count() > 0) {
            return; // Already seeded
        }

        // 1. Seed Roles
        Role adminRole = roleRepository.save(Role.builder().name("ADMIN").build());
        Role userRole = roleRepository.save(Role.builder().name("USER").build());

        // 2. Seed Default User
        User admin = User.builder()
                .firstName("System")
                .lastName("Admin")
                .email("admin@managemyvault.com")
                .passwordHash(passwordEncoder.encode("password"))
                .build();
        admin.getRoles().add(adminRole);
        admin = userRepository.save(admin);

        // 3. Seed Account & Organization
        Account account = accountRepository.save(Account.builder()
                .name("ManageMyVault Demo Account")
                .subdomain("demo")
                .build());

        Organization org = orgRepository.save(Organization.builder()
                .account(account)
                .name("Acme Corp")
                .shortName("ACME")
                .createdBy(admin)
                .tags(List.of("VIP", "Retail"))
                .build());

        // 4. Seed Asset Types (The Flexible Engine)
        AssetType serverType = assetTypeRepository.save(AssetType.builder()
                .account(account)
                .name("Server")
                .slug("server")
                .icon("Server")
                .color("#3b82f6")
                .isSystem(true)
                .sidebarCategory("Infrastructure")
                .build());

        AssetType networkType = assetTypeRepository.save(AssetType.builder()
                .account(account)
                .name("Network Switch")
                .slug("network-switch")
                .icon("Network")
                .color("#10b981")
                .isSystem(true)
                .sidebarCategory("Infrastructure")
                .build());

        System.out.println("✅ Database seeded with default Admin (admin@managemyvault.com / password) and initial schema!");
    }
}
