package com.example.maintenance.service;

import com.example.maintenance.dto.LoginRequest;
import com.example.maintenance.dto.LoginResponse;
import com.example.maintenance.security.JwtTokenProvider;
import com.example.maintenance.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider tokenProvider;

    public LoginResponse login(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        String role = userPrincipal.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");

        return LoginResponse.builder()
                .token(jwt)
                .userId(userPrincipal.getId())
                .name(userPrincipal.getName())
                .role(role)
                .tenantId(userPrincipal.getTenantId())
                .tenantName(userPrincipal.getTenantName())
                .mustChangePassword(userPrincipal.isMustChangePassword())
                .build();
    }
}
