package com.managemyvault.backend.config;

import org.quartz.JobBuilder;
import org.quartz.JobDetail;
import org.quartz.Trigger;
import org.quartz.TriggerBuilder;
import org.quartz.SimpleScheduleBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.managemyvault.backend.jobs.SslExpiryJob;

@Configuration
public class QuartzConfig {

    @Bean
    public JobDetail sslExpiryJobDetail() {
        return JobBuilder.newJob(SslExpiryJob.class)
                .withIdentity("sslExpiryJob")
                .storeDurably()
                .build();
    }

    @Bean
    public Trigger sslExpiryJobTrigger(JobDetail sslExpiryJobDetail) {
        return TriggerBuilder.newTrigger()
                .forJob(sslExpiryJobDetail)
                .withIdentity("sslExpiryTrigger")
                .withSchedule(SimpleScheduleBuilder.simpleSchedule()
                        .withIntervalInHours(24) // Run daily
                        .repeatForever())
                .build();
    }
}
