package com.apollofc.service;

import com.apollofc.dto.StaffDto;
import com.apollofc.repository.StaffRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class StaffService {

    private final StaffRepository staffRepository;

    public StaffService(StaffRepository staffRepository) {
        this.staffRepository = staffRepository;
    }

    public List<StaffDto> getAllStaff() {
        return staffRepository.findAllByOrderBySortOrderAsc()
                .stream().map(StaffDto::from).toList();
    }
}
