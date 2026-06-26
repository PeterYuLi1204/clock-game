package com.example.clockgamebackend.websocket;

import com.example.clockgamebackend.game.dto.StartRequest;
import com.example.clockgamebackend.game.dto.StopRequest;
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
    private StartRequest startRequest;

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

        System.out.println("Received: " + socketMessage.payload().toString());

        var violations = validator.validate(socketMessage);

        if (!violations.isEmpty()) {
           for (var violation : violations) {
               String errorMessage = violation.getPropertyPath().toString() + ": " + violation.getMessage();
               System.err.println(errorMessage);
               session.sendMessage(new TextMessage(errorMessage));
           }
           return;
        }

        switch (socketMessage.type()) {
            case JOIN, LEAVE -> {
            }
            case START -> {
                startRequest = objectMapper.treeToValue(socketMessage.payload(), StartRequest.class);
                startTime = currentTime;
            }
            case STOP -> {
                StopRequest stopRequest = objectMapper.treeToValue(socketMessage.payload(), StopRequest.class);
                boolean startTimeMatches = stopRequest.startTime() == startRequest.startTime();
                boolean elapsedTimeMatches = stopRequest.elapsedTime() == stopRequest.stopTime() - stopRequest.startTime();

                if (!startTimeMatches || !elapsedTimeMatches) {
                    System.err.println("Time stamps incorrect");
                    System.err.println(startRequest.startTime() + " " + stopRequest.startTime() + " " + stopRequest.elapsedTime());
                    session.sendMessage(new TextMessage("Time stamps incorrect"));
                    return;
                }

                Duration duration = Duration.between(startTime, currentTime);
                long serverElapsedTime = duration.toMillis();
                long elapsedTimeDifference = Math.abs(stopRequest.elapsedTime() - serverElapsedTime);
                System.err.println("Elapsed time difference: " + elapsedTimeDifference + " ms");

                if (elapsedTimeDifference > 200) {
                    System.err.println("Elapsed time discrepancy");
                    session.sendMessage(new TextMessage("Elapsed time discrepancy"));
                    return;
                }

                System.out.println(serverElapsedTime);
                session.sendMessage(new TextMessage("Server: " + serverElapsedTime + " Client: " + stopRequest.elapsedTime()));
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, @NonNull CloseStatus status) {
        System.out.println("WebSocket closed: " + session.getId());
    }
}
