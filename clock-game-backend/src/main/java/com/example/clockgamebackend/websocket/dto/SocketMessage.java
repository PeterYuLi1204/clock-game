package com.example.clockgamebackend.websocket.dto;

import jakarta.validation.constraints.NotNull;
import tools.jackson.databind.JsonNode;

public class SocketMessage {
    @NotNull
    private MessageType type;

    @NotNull
    private JsonNode payload;

    public MessageType getType() {
        return type;
    }

    public void setType(MessageType type) {
        this.type = type;
    }

    public JsonNode getPayload() {
        return payload;
    }

    public void setPayload(JsonNode payload) {
        this.payload = payload;
    }
}
