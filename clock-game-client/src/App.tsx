import { useEffect, useState } from "react";
import { MessageType } from "./api/dto/SocketMessage";
import { useWebSocket } from "./hooks/useWebSocket";

function App() {
  const [messages, setMessages] = useState<string[]>([]);
  const { sendMessage } = useWebSocket({
    url: import.meta.env.VITE_WS_URL,
    onMessage: (event) => {
      setMessages((prev) => [...prev, event.data]);
    },
  });

  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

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
    const currentTime = Math.round(performance.now());

    const messageSent = sendMessage({
      type: MessageType.START,
      payload: {
        startTime: currentTime,
      },
    });

    if (messageSent) {
      setStartTime(currentTime);
    }
  };

  const stopTimer = () => {
    if (startTime === null) return;

    const currentTime = Math.round(performance.now());
    const elapsedTime = currentTime - startTime;

    const messageSent = sendMessage({
      type: MessageType.STOP,
      payload: {
        startTime,
        stopTime: currentTime,
        elapsedTime,
      },
    });

    if (messageSent) {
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
