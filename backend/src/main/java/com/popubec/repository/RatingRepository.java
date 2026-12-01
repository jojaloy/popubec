package com.popubec.repository;

import com.popubec.entity.Rating;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RatingRepository extends JpaRepository<Rating, Long> {

    Optional<Rating> findByUserIdAndTargetTypeAndTargetId(
        Long userId, String targetType, Long targetId);
}
