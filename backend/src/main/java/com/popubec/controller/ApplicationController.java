package com.popubec.controller;

import com.popubec.entity.Application;
import com.popubec.entity.User;
import com.popubec.security.Access;
import com.popubec.service.ApplicationService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applications;
    private final Access access;

    public ApplicationController(ApplicationService applications, Access access) {
        this.applications = applications;
        this.access = access;
    }

    @GetMapping
    public List<Application> list(HttpServletRequest request) {
        return applications.list(access.current(request).orElse(null));
    }

    @PostMapping
    public Application submit(@RequestBody Application draft, HttpServletRequest request) {
        return applications.submit(access.requireRole(request, User.TENANT), draft);
    }

    /** Body: { "status": "Approved", "tentId": "T3", "remarks": "..." } (tentId and remarks are optional). */
    @PatchMapping("/{id}/status")
    public Application changeStatus(
            @PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest request) {
        User actor = access.requireRole(request, User.ADMIN, User.TENANT);
        return applications.changeStatus(
            actor, id, body.get("status"), body.get("tentId"), body.get("remarks"));
    }
}
