package com.managemyvault.backend.models.password;

import com.managemyvault.backend.models.Account;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Entity
@Table(name = "password_tags", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"account_id", "name"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PasswordTag {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 7)
    @Builder.Default
    private String color = "#6366F1";
}
