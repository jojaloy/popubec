package com.popubec.controller;

import com.popubec.config.DemoDataSeeder;
import com.popubec.entity.User;
import com.popubec.security.Access;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final DemoDataSeeder seeder;
    private final Access access;

    public AdminController(DemoDataSeeder seeder, Access access) {
        this.seeder = seeder;
        this.access = access;
    }

    /** Admin > Dashboard > Reset demo data. */
    @PostMapping("/reset-demo")
    public void resetDemo(HttpServletRequest request) {
        access.requireRole(request, User.ADMIN);
        seeder.reset();
    }
}
