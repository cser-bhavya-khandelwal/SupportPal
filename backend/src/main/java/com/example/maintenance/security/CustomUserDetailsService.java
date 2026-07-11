package com.example.maintenance.security;

import com.example.maintenance.entity.User;
import com.example.maintenance.repository.GlobalUserLookup;
import com.example.maintenance.repository.GlobalUserRecord;
import com.example.maintenance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Collections;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GlobalUserLookup globalUserLookup;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        GlobalUserRecord userRecord = globalUserLookup.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email : " + email));

        Collection<GrantedAuthority> authorities = Collections.singletonList(
                new SimpleGrantedAuthority("ROLE_" + userRecord.role().name())
        );

        return new UserPrincipal(
                userRecord.userId(),
                userRecord.name(),
                userRecord.email(),
                userRecord.password(),
                userRecord.tenantId(),
                userRecord.tenantName(),
                userRecord.enabled(),
                userRecord.mustChangePassword(),
                authorities
        );
    }

    @Transactional(readOnly = true)
    public UserDetails loadUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id : " + id));
        return UserPrincipal.create(user);
    }
}
