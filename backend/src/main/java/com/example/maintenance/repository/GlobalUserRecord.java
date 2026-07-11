package com.example.maintenance.repository;

import com.example.maintenance.entity.Role;

/**
 * Immutable projection record specifically holding only the fields required for user authentication.
 */
public record GlobalUserRecord(
    Long userId,
    Long tenantId,
    String tenantName,
    String name,
    String email,
    String password,
    Role role,
    boolean enabled,
    boolean mustChangePassword
) {}
