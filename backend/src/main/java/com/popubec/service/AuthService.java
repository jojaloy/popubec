package com.popubec.service;

import com.popubec.entity.User;
import com.popubec.exception.ApiException;
import com.popubec.repository.UserRepository;
import com.popubec.rules.ImageRules;
import com.popubec.security.Access;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final String EMAIL_PATTERN = "^\\S+@\\S+\\.\\S+$";

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final Access access;

    public AuthService(UserRepository users, PasswordEncoder encoder, Access access) {
        this.users = users;
        this.encoder = encoder;
        this.access = access;
    }

    /** Anyone can register as a shopper (User) or a business owner (Tenant). Admins are seeded. */
    public Map<String, Object> register(Map<String, String> body) {
        String name = text(body.get("name"));
        String email = text(body.get("email")).toLowerCase();
        String password = body.get("password") == null ? "" : body.get("password");

        Map<String, String> errors = new LinkedHashMap<>();
        if (name.isEmpty()) errors.put("name", "Your name is required.");
        if (!email.matches(EMAIL_PATTERN)) errors.put("email", "Enter a valid email.");
        if (password.length() < 6) errors.put("password", "Use at least 6 characters.");
        if (errors.isEmpty() && users.existsByEmail(email)) {
            errors.put("email", "That email is already registered.");
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, errors.values().iterator().next(), errors);
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(encoder.encode(password));
        user.setRole(User.TENANT.equals(body.get("role")) ? User.TENANT : User.USER);
        users.save(user);
        return session(user);
    }

    public Map<String, Object> login(Map<String, String> body) {
        String email = text(body.get("email")).toLowerCase();
        String password = body.get("password") == null ? "" : body.get("password");
        User user = users.findByEmail(email)
            .filter(found -> encoder.matches(password, found.getPasswordHash()))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect email or password."));
        return session(user);
    }

    /** Shoppers and admins change their own name and profile picture. */
    public User updateAccount(User current, Map<String, String> body) {
        String name = text(body.get("name"));
        if (name.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Your name is required.", Map.of("name", "Your name is required."));
        }
        current.setName(name);
        if (body.containsKey("avatar")) current.setAvatar(ImageRules.clean(body.get("avatar"), "avatar"));
        return users.save(current);
    }

    private Map<String, Object> session(User user) {
        return Map.of("token", access.openSession(user), "user", user);
    }

    private static String text(String value) {
        return value == null ? "" : value.trim();
    }
}
