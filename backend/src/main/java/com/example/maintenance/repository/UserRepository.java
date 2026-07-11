package com.example.maintenance.repository;

import com.example.maintenance.entity.Role;
import com.example.maintenance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    List<User> findByRole(Role role);
    List<User> findByRoleIn(List<Role> roles);
    Optional<User> findByIdAndRole(Long id, Role role);
}
