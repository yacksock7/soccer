package com.apollofc.repository;

import com.apollofc.entity.Notice;
import com.apollofc.entity.NoticeCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NoticeRepository extends JpaRepository<Notice, Long> {
    Page<Notice> findByCategory(NoticeCategory category, Pageable pageable);
}
