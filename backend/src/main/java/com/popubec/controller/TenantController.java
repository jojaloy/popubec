package com.popubec.controller;

import com.popubec.entity.Tenant;
import com.popubec.entity.User;
import com.popubec.security.Access;
import com.popubec.service.TenantService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tenants")
public class TenantController {

    private final TenantService tenants;
    private final Access access;

    public TenantController(TenantService tenants, Access access) {
        this.tenants = tenants;
        this.access = access;
    }

    @GetMapping
    public List<Tenant> list(HttpServletRequest request) {
        return tenants.list(access.current(request).orElse(null));
    }

    /** The signed-in tenant creates or edits their own business profile. */
    @PutMapping("/me")
    public Map<String, Object> saveMine(@RequestBody Tenant draft, HttpServletRequest request) {
        return tenants.saveOwnProfile(access.requireRole(request, User.TENANT), draft);
    }

    @PatchMapping("/{id}/active")
    public Tenant setActive(
            @PathVariable Long id, @RequestBody Map<String, Boolean> body, HttpServletRequest request) {
        access.requireRole(request, User.ADMIN);
        return tenants.setActive(id, Boolean.TRUE.equals(body.get("active")));
    }
}
