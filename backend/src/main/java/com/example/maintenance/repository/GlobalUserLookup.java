package com.example.maintenance.repository;

import com.example.maintenance.entity.Role;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Optional;

@Component
public class GlobalUserLookup {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public Optional<GlobalUserRecord> findByEmail(String email) {
        String sql = "SELECT u.id, u.name, u.email, u.password, u.role, u.enabled, u.must_change_password, u.tenant_id, t.name AS tenant_name " +
                     "FROM users u " +
                     "JOIN tenants t ON u.tenant_id = t.id " +
                     "WHERE LOWER(u.email) = LOWER(?)";
        try {
            GlobalUserRecord record = jdbcTemplate.queryForObject(sql, this::mapRowToRecord, email);
            return Optional.ofNullable(record);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    public boolean existsByEmail(String email) {
        String sql = "SELECT COUNT(*) FROM users WHERE LOWER(email) = LOWER(?)";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, email);
        return count != null && count > 0;
    }

    private GlobalUserRecord mapRowToRecord(ResultSet rs, int rowNum) throws SQLException {
        return new GlobalUserRecord(
                rs.getLong("id"),
                rs.getLong("tenant_id"),
                rs.getString("tenant_name"),
                rs.getString("name"),
                rs.getString("email"),
                rs.getString("password"),
                Role.valueOf(rs.getString("role")),
                rs.getBoolean("enabled"),
                rs.getBoolean("must_change_password")
        );
    }
}
