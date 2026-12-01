package com.popubec.service;

import com.popubec.entity.Rating;
import com.popubec.entity.User;
import com.popubec.exception.ApiException;
import com.popubec.repository.EventRepository;
import com.popubec.repository.RatingRepository;
import com.popubec.repository.TenantRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class RatingService {

    public static final int MIN_SCORE = 1;
    public static final int MAX_SCORE = 5;

    private final RatingRepository ratings;
    private final EventRepository events;
    private final TenantRepository tenants;

    public RatingService(RatingRepository ratings, EventRepository events, TenantRepository tenants) {
        this.ratings = ratings;
        this.events = events;
        this.tenants = tenants;
    }

    public List<Rating> list() {
        return ratings.findAll();
    }

    /** One rating per user per event or tenant. Rating again replaces the earlier score. */
    public Rating rate(User shopper, Rating draft) {
        if (draft.getScore() < MIN_SCORE || draft.getScore() > MAX_SCORE) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                "Rate from " + MIN_SCORE + " to " + MAX_SCORE + " stars.");
        }
        boolean exists = Rating.EVENT.equals(draft.getTargetType())
            ? draft.getTargetId() != null && events.existsById(draft.getTargetId())
            : Rating.TENANT.equals(draft.getTargetType())
                && draft.getTargetId() != null && tenants.existsById(draft.getTargetId());
        if (!exists) throw new ApiException(HttpStatus.NOT_FOUND, "There is nothing to rate here.");

        Rating rating = ratings
            .findByUserIdAndTargetTypeAndTargetId(shopper.getId(), draft.getTargetType(), draft.getTargetId())
            .orElseGet(Rating::new);
        rating.setUserId(shopper.getId());
        rating.setTargetType(draft.getTargetType());
        rating.setTargetId(draft.getTargetId());
        rating.setScore(draft.getScore());
        return ratings.save(rating);
    }
}
