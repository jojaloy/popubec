package com.popubec.controller;

import com.popubec.entity.User;
import com.popubec.security.Access;
import com.popubec.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;
    private final Access access;

    public AuthController(AuthService auth, Access access) {
        this.auth = auth;
        this.access = access;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, String> body) {
        return auth.register(body);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body) {
        return auth.login(body);
    }

    /** The signed-in user. The React app calls this on page load to check its saved token. */
    @GetMapping("/me")
    public User me(HttpServletRequest request) {
        return access.requireLogin(request);
    }

    /** The signed-in user changes their own name and profile picture. */
    @PutMapping("/me")
    public User updateMe(@RequestBody Map<String, String> body, HttpServletRequest request) {
        return auth.updateAccount(access.requireLogin(request), body);
    }

    @PostMapping("/logout")
    public void logout(HttpServletRequest request) {
        access.closeSession(request);
    }
}
