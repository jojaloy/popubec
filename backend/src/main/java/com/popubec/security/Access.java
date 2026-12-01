package com.popubec.security;

import com.popubec.entity.User;
import com.popubec.exception.ApiException;
import com.popubec.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/**
 * Who is calling? Login hands out a random token; the React app sends it back as
 * "Authorization: Bearer <token>". Sessions live in memory, so restarting the
 * backend logs everyone out (fine for development).
 */
@Component
public class Access {

    private static final String BEARER = "Bearer ";

    private final Map<String, Long> sessions = new ConcurrentHashMap<>();
    private final UserRepository users;

    public Access(UserRepository users) {
        this.users = users;
    }

    public String openSession(User user) {
        String token = UUID.randomUUID().toString();
        sessions.put(token, user.getId());
        return token;
    }

    public void closeSession(HttpServletRequest request) {
        String token = tokenOf(request);
        if (token != null) sessions.remove(token);
    }

    /** The signed-in user, or empty for a visitor. */
    public Optional<User> current(HttpServletRequest request) {
        String token = tokenOf(request);
        Long id = token == null ? null : sessions.get(token);
        return id == null ? Optional.empty() : users.findById(id);
    }

    public User requireLogin(HttpServletRequest request) {
        return current(request)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Please log in first."));
    }

    public User requireRole(HttpServletRequest request, String... roles) {
        User user = requireLogin(request);
        if (!List.of(roles).contains(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have access to this.");
        }
        return user;
    }

    private String tokenOf(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        return header != null && header.startsWith(BEARER) ? header.substring(BEARER.length()) : null;
    }
}
