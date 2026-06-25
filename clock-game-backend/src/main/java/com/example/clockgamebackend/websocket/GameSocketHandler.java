package com.example.clockgamebackend.websocket;

import com.example.clockgamebackend.websocket.dto.SocketMessage;
import jakarta.validation.Validator;
import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.databind.ObjectMapper;

import java.time.Duration;
import java.time.Instant;

@Component
public class GameSocketHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper;
    private final Validator validator;

    private Instant startTime;

    public GameSocketHandler(ObjectMapper objectMapper, Validator validator) {
        this.objectMapper = objectMapper;
        this.validator = validator;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        System.out.println("WebSocket connected: " + session.getId());
    }

    @Override
    protected void handleTextMessage(@NonNull WebSocketSession session, TextMessage message) throws Exception {
        Instant currentTime = Instant.now();

        // Handle mapping JSON string into a Java object
        SocketMessage socketMessage;

        try {
            socketMessage = objectMapper.readValue(message.getPayload(), SocketMessage.class);
        }  catch (IllegalArgumentException e) {
            System.err.println("Invalid message type");
            session.sendMessage(new TextMessage("Invalid message type"));
            return;
        }

        var violations = validator.validate(socketMessage);

        if (!violations.isEmpty()) {
           for (var violation : violations) {
               String errorMessage = violation.getPropertyPath().toString() + ": " + violation.getMessage();
               System.err.println(errorMessage);
               session.sendMessage(new TextMessage(errorMessage));
           }
           return;
        }

        switch (socketMessage.getType()) {
            case JOIN, LEAVE -> {
            }
            case START -> {
                startTime = currentTime;
            }
            case STOP -> {
                Duration duration = Duration.between(startTime, currentTime);
                long millisElapsed = duration.toMillis();
                System.out.println(millisElapsed);
                session.sendMessage(new TextMessage(String.valueOf(millisElapsed)));
            }
        }

        System.out.println("Received: " + socketMessage.getPayload());

    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, @NonNull CloseStatus status) {
        System.out.println("WebSocket closed: " + session.getId());
    }
}
