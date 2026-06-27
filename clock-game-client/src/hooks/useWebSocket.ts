import { useCallback, useEffect, useRef } from "react";
import type { SocketMessage } from "../api/dto/SocketMessage";

type UseWebSocketOptions = {
  url: string;
  onMessage: (event: MessageEvent) => void;
};

export function useWebSocket({ url, onMessage }: UseWebSocketOptions) {
  const socketRef = useRef<WebSocket | null>(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
      console.log("Received from server:", event.data);
      onMessageRef.current(event);
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [url]);

  const sendMessage = useCallback((message: SocketMessage) => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      return false;
    }

    socketRef.current.send(JSON.stringify(message));
    return true;
  }, []);

  return { sendMessage };
}
