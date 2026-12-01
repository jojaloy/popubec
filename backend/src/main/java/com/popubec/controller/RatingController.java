package com.popubec.controller;

import com.popubec.entity.Rating;
import com.popubec.entity.User;
import com.popubec.security.Access;
import com.popubec.service.RatingService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    private final RatingService ratings;
    private final Access access;

    public RatingController(RatingService ratings, Access access) {
        this.ratings = ratings;
        this.access = access;
    }

    @GetMapping
    public List<Rating> list() {
        return ratings.list();
    }

    /** Body: { "targetType": "Event" | "Tenant", "targetId": 1, "score": 1-5 }. Shoppers only. */
    @PutMapping
    public Rating rate(@RequestBody Rating draft, HttpServletRequest request) {
        return ratings.rate(access.requireRole(request, User.USER), draft);
    }
}
