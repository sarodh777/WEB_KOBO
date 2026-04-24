package com.shopnow.service;

import com.shopnow.dto.*;
import com.shopnow.model.OtpToken;
import com.shopnow.model.User;
import com.shopnow.repository.OtpTokenRepository;
import com.shopnow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final OtpTokenRepository otpTokenRepository;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.otp.expiry-minutes:10}")
    private int otpExpiryMinutes;

    @Value("${google.client.id}")
    private String googleClientId;

    // ─── REGISTER ────────────────────────────────────────────────────────────────
    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            return AuthResponse.error("Email already registered. Please log in.");
        }

        User user = new User();
        user.setName(req.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setRole("USER");
        user.setVerified(false);
        userRepository.save(user);

        try {
            sendOtp(email, user.getName());
        } catch (RuntimeException e) {
            // Ensure we don't leave an unverified account that can never receive an OTP.
            otpTokenRepository.deleteAllByEmail(email);
            userRepository.delete(user);
            return AuthResponse.error(
                    "Could not send OTP email. Configure SMTP in backend `application.properties` " +
                    "(`spring.mail.username` and `spring.mail.password` app password), then try again."
            );
        }

        return AuthResponse.builder()
                .email(email)
                .name(user.getName())
                .message("Account created! Check your email for the 6-digit OTP.")
                .build();
    }

    // ─── VERIFY OTP ──────────────────────────────────────────────────────────────
    @Transactional
    public AuthResponse verifyOtp(VerifyOtpRequest req) {
        String email = req.getEmail().trim().toLowerCase();

        Optional<OtpToken> latestOtp = otpTokenRepository.findTopByEmailOrderByCreatedAtDesc(email);

        if (latestOtp.isEmpty()) {
            return AuthResponse.error("No OTP found for this email. Please register again.");
        }

        OtpToken otpToken = latestOtp.get();

        if (otpToken.isUsed()) {
            return AuthResponse.error("OTP already used. Request a new one.");
        }
        if (otpToken.isExpired()) {
            return AuthResponse.error("OTP has expired. Please request a new one.");
        }
        if (!otpToken.getOtp().equals(req.getOtp().trim())) {
            return AuthResponse.error("Invalid OTP. Please try again.");
        }

        // Mark OTP used
        otpToken.setUsed(true);
        otpTokenRepository.save(otpToken);

        // Mark user verified
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setVerified(true);
        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), user.getRole());
        return AuthResponse.success(token, user.getName(), user.getEmail(), user.getRole(),
                "Email verified! Welcome to ShopNow.");
    }

    // ─── RESEND OTP ──────────────────────────────────────────────────────────────
    @Transactional
    public AuthResponse resendOtp(String email) {
        String normalizedEmail = email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElse(null);

        if (user == null) {
            return AuthResponse.error("No account found with this email.");
        }
        if (user.isVerified()) {
            return AuthResponse.error("Email is already verified.");
        }

        otpTokenRepository.deleteAllByEmail(normalizedEmail);
        sendOtp(normalizedEmail, user.getName());
        return AuthResponse.builder()
                .email(normalizedEmail)
                .message("New OTP sent to " + normalizedEmail)
                .build();
    }

    // ─── LOGIN ───────────────────────────────────────────────────────────────────
    public AuthResponse login(LoginRequest req) {
        String email = req.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null || !passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            return AuthResponse.error("Invalid email or password.");
        }
        if (!user.isVerified()) {
            return AuthResponse.error("Please verify your email before logging in.");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole());
        return AuthResponse.success(token, user.getName(), user.getEmail(), user.getRole(),
                "Welcome back, " + user.getName() + "!");
    }

    // ─── GOOGLE AUTH ─────────────────────────────────────────────────────────────
    @Transactional
    public AuthResponse googleAuth(GoogleAuthRequest req) {
        // Validate Google ID token via Google tokeninfo endpoint
        Map<String, Object> googleInfo = validateGoogleToken(req.getCredential());

        if (googleInfo == null) {
            return AuthResponse.error("Invalid Google token. Please try again.");
        }

        String googleId  = (String) googleInfo.get("sub");
        String email     = (String) googleInfo.get("email");
        String name      = (String) googleInfo.get("name");
        boolean verified = coerceBoolean(googleInfo.get("email_verified"));

        if (email == null || !verified) {
            return AuthResponse.error("Google account email is not verified.");
        }

        // Find or create user
        User user = userRepository.findByEmail(email.toLowerCase())
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setName(name != null ? name : email.split("@")[0]);
                    newUser.setEmail(email.toLowerCase());
                    newUser.setGoogleId(googleId);
                    newUser.setRole("USER");
                    newUser.setVerified(true);
                    return newUser;
                });

        // Update googleId if missing
        if (user.getGoogleId() == null) {
            user.setGoogleId(googleId);
        }
        user.setVerified(true);
        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), user.getRole());
        return AuthResponse.success(token, user.getName(), user.getEmail(), user.getRole(),
                "Signed in with Google!");
    }

    // ─── GET CURRENT USER ────────────────────────────────────────────────────────
    public AuthResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return AuthResponse.builder()
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .verified(user.isVerified())
                .build();
    }

    // ─── HELPERS ─────────────────────────────────────────────────────────────────
    private void sendOtp(String email, String name) {
        // Delete any old OTPs first
        otpTokenRepository.deleteAllByEmail(email);

        String otp = String.format("%06d", new Random().nextInt(999999));

        OtpToken token = new OtpToken();
        token.setEmail(email);
        token.setOtp(otp);
        token.setExpiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes));
        token.setUsed(false);
        otpTokenRepository.save(token);

        emailService.sendOtpEmail(email, name, otp);
    }

    private boolean coerceBoolean(Object value) {
        if (value == null) return false;
        if (value instanceof Boolean b) return b;
        if (value instanceof String s) return "true".equalsIgnoreCase(s.trim());
        if (value instanceof Number n) return n.intValue() != 0;
        return false;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> validateGoogleToken(String idToken) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = "https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken;
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);

            if (response == null) return null;

            // Verify the token was issued for our app
            String aud = (String) response.get("aud");
            if (aud == null || (!aud.equals(googleClientId) && !googleClientId.equals("YOUR_GOOGLE_CLIENT_ID_HERE"))) {
                return null;
            }
            return response;
        } catch (Exception e) {
            return null;
        }
    }
}
