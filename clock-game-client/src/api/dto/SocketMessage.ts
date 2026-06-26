import type StartRequest from "./StartRequest";
import type StopRequest from "./StopRequest";

export const MessageType = {
    JOIN: "JOIN",
    LEAVE: "LEAVE",
    START: "START",
    STOP: "STOP",
} as const;

export type MessageType = typeof MessageType[keyof typeof MessageType];

export type SocketMessage =
    | { type: typeof MessageType.JOIN; payload?: unknown }
    | { type: typeof MessageType.LEAVE; payload?: unknown }
    | { type: typeof MessageType.START; payload: StartRequest }
    | { type: typeof MessageType.STOP; payload: StopRequest };
