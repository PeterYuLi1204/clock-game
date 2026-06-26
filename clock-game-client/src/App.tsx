import { useEffect, useRef, useState } from "react";
import { type SocketMessage, MessageType } from "./api/dto/SocketMessage";

function App() {
  const socketRef: React.RefObject<WebSocket | null> = useRef(null);
  const [messages, setMessages] = useState<string[]>([]);

  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  // Establish WebSocket connection on component mount
  useEffect(() => {
    const socket = new WebSocket(import.meta.env.VITE_WS_URL);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
      console.log("Received from server:", event.data);
      setMessages((prev) => [...prev, event.data]);
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      socket.close();
    };
  }, []);

  // Update elapsed time every animation frame when the timer is running
  useEffect(() => {
    if (startTime === null) return;

    let animationFrameId: number;

    const updateElapsed = () => {
      setElapsed(performance.now() - startTime);
      animationFrameId = requestAnimationFrame(updateElapsed);
    };

    animationFrameId = requestAnimationFrame(updateElapsed);

    return () => cancelAnimationFrame(animationFrameId);
  }, [startTime]);

  const startTimer = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const currentTime = Math.round(performance.now());

      const message: SocketMessage = {
        type: MessageType.START,
        payload: {
          startTime: currentTime,
        },
      };
      socketRef.current.send(JSON.stringify(message));

      setStartTime(currentTime);
    }
  };

  const stopTimer = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN && startTime !== null) {
      const currentTime = Math.round(performance.now());
      const elapsedTime = currentTime - startTime;

      const message: SocketMessage = {
        type: MessageType.STOP,
        payload: {
          startTime,
          stopTime: currentTime,
          elapsedTime,
        },
      };
      socketRef.current.send(JSON.stringify(message));

      setElapsed(elapsedTime);
      setStartTime(null);
    }
  };

  return (
    <div>
      <h1>WebSocket Clock Game</h1>
      <button onClick={startTimer}>Start</button>
      <button onClick={stopTimer}>Stop</button>

      <div>{(elapsed / 1000).toFixed(2)} s</div>

      <ul>
        {messages.map((msg, i) => (
          <li key={i}>{msg}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
