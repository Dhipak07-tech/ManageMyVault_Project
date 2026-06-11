package com.managemyvault.backend.schedulers;

import com.managemyvault.backend.models.password.RotationSchedule;
import com.managemyvault.backend.repositories.password.PasswordShareLinkRepository;
import com.managemyvault.backend.repositories.password.RotationScheduleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class PasswordRotationScheduler {

    private static final Logger logger = LoggerFactory.getLogger(PasswordRotationScheduler.class);

    @Autowired
    private RotationScheduleRepository rotationScheduleRepository;

    @Autowired
    private PasswordShareLinkRepository shareLinkRepository;

    // Run every day at 00:00
    @Scheduled(cron = "0 0 0 * * ?")
    public void processRotations() {
        logger.info("Starting Password Rotation Scheduler...");

        // 1. Process explicit rotation schedules
        LocalDateTime now = LocalDateTime.now();
        List<RotationSchedule> dueSchedules = rotationScheduleRepository.findActiveSchedulesDueBefore(now);
        
        for (RotationSchedule schedule : dueSchedules) {
            logger.info("Password rotation due for password ID: {}", schedule.getPassword().getId());
            // Here we would typically send an email/notification to the notifyUsers
            // or perform an auto-rotation if an integration is configured
            
            // For now, we update the last_run_at and next_run_at
            schedule.setLastRunAt(now);
            schedule.setNextRunAt(now.plusDays(schedule.getIntervalDays()));
            rotationScheduleRepository.save(schedule);
        }

        // 2. Deactivate expired share links
        int deactivated = shareLinkRepository.deactivateExpiredLinks(now);
        logger.info("Deactivated {} expired share links.", deactivated);
        
        logger.info("Finished Password Rotation Scheduler.");
    }
}
