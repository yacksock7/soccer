package com.apollofc.service;

import com.apollofc.dto.ApplicationDto;
import com.apollofc.dto.ApplicationRequest;
import com.apollofc.entity.Application;
import com.apollofc.entity.ApplicationStatus;
import com.apollofc.repository.ApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ApplicationService {

    private final ApplicationRepository applicationRepository;

    public ApplicationService(ApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    @Transactional
    public ApplicationDto submit(ApplicationRequest request) {
        Application app = new Application();
        app.setName(request.getName());
        app.setPhone(request.getPhone());
        app.setPosition(request.getPosition());
        app.setIntroduction(request.getIntroduction());
        app.setStatus(ApplicationStatus.RECEIVED);
        return ApplicationDto.from(applicationRepository.save(app));
    }
}
