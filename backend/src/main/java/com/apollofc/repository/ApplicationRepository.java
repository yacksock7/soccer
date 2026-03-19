package com.apollofc.repository;

import com.apollofc.entity.Application;
import com.apollofc.entity.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    Page<Application> findByStatus(ApplicationStatus status, Pageable pageable);
}
