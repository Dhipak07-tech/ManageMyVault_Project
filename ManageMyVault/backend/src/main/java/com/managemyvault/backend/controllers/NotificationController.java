package com.managemyvault.backend.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
public class NotificationController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // Client sends to /app/notify
    @MessageMapping("/notify")
    public void processNotification(@Payload Map<String, String> payload) {
        String recipientId = payload.get("recipientId");
        String message = payload.get("message");
        
        // Broadcasts to /user/{recipientId}/queue/notifications
        messagingTemplate.convertAndSendToUser(
                recipientId,
                "/queue/notifications",
                Map.of("message", message, "timestamp", System.currentTimeMillis())
        );
    }
    
    // Programmatic method to send notifications from other Services (like SSL expiry)
    public void sendNotification(String userId, String message) {
        messagingTemplate.convertAndSendToUser(
                userId,
                "/queue/notifications",
                Map.of("message", message, "timestamp", System.currentTimeMillis())
        );
    }
}
