package com.shopnow.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String name;
    private String email;
    private String role;
    private boolean verified;
    private String message;

    // Convenience factory for error responses
    public static AuthResponse error(String message) {
        return AuthResponse.builder().message(message).build();
    }

    // Convenience factory for success with token
    public static AuthResponse success(String token, String name, String email, String role, String message) {
        return AuthResponse.builder()
                .token(token)
                .name(name)
                .email(email)
                .role(role)
                .verified(true)
                .message(message)
                .build();
    }
}
