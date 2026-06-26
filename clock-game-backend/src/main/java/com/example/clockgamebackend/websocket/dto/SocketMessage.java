package com.example.clockgamebackend.websocket.dto;

import tools.jackson.databind.JsonNode;

public record SocketMessage(MessageType type, JsonNode payload) {
}
