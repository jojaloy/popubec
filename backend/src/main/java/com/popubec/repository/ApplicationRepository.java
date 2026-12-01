package com.popubec.repository;

import com.popubec.entity.Application;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    List<Application> findAllByOrderBySubmittedAtDesc();

    List<Application> findByEventId(Long eventId);

    List<Application> findByTenantId(Long tenantId);

    List<Application> findByStatusIn(Collection<String> statuses);

    boolean existsByEventId(Long eventId);

    boolean existsByTenantIdAndEventIdAndStatusIn(
        Long tenantId, Long eventId, Collection<String> statuses);
}
