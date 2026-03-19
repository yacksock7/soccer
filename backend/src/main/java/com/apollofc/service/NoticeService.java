package com.apollofc.service;

import com.apollofc.dto.NoticeDto;
import com.apollofc.dto.PageResponse;
import com.apollofc.entity.Notice;
import com.apollofc.entity.NoticeCategory;
import com.apollofc.repository.NoticeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class NoticeService {

    private final NoticeRepository noticeRepository;

    public NoticeService(NoticeRepository noticeRepository) {
        this.noticeRepository = noticeRepository;
    }

    public PageResponse<NoticeDto> getNotices(NoticeCategory category, Pageable pageable) {
        Page<Notice> page;
        if (category != null) {
            page = noticeRepository.findByCategory(category, pageable);
        } else {
            page = noticeRepository.findAll(pageable);
        }
        return PageResponse.from(page, NoticeDto::from);
    }

    public NoticeDto getNotice(Long id) {
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notice not found"));
        notice.setViewCount(notice.getViewCount() + 1);
        return NoticeDto.from(notice);
    }
}
