package com.popubec.repository;

import com.popubec.entity.PopUpEvent;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EventRepository extends JpaRepository<PopUpEvent, Long> {

    List<PopUpEvent> findByStatusNotOrderByIdAsc(String status);

    List<PopUpEvent> findAllByOrderByIdAsc();

    /** Row lock so two admins cannot give the same tent away at the same moment. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from PopUpEvent e where e.id = :id")
    Optional<PopUpEvent> findByIdForUpdate(@Param("id") Long id);
}
