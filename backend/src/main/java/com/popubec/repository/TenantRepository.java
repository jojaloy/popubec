package com.popubec.repository;

import com.popubec.entity.Tenant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenantRepository extends JpaRepository<Tenant, Long> {

    List<Tenant> findByActiveTrue();
}
