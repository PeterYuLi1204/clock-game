import { useEffect, useRef, useState } from "react";

function App() {
  const socketRef: React.RefObject<WebSocket | null> = useRef(null);
  const [messages, setMessages] = useState([]);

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

  const startTimer = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: "START",
        payload: {
          user: "abc",
        },
      };
      socketRef.current.send(JSON.stringify(message));
    }
  };

  const stopTimer = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: "STOP",
        payload: {
          user: "abc",
        },
      };
      socketRef.current.send(JSON.stringify(message));
    }
  };

  const testLatency = async () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: "START",
        payload: {
          user: "abc",
        },
      };
      socketRef.current.send(JSON.stringify(message));

      await new Promise((resolve) => setTimeout(resolve, 3000));

      const stopMessage = {
        type: "STOP",
        payload: {
          user: "abc",
        },
      };
      socketRef.current.send(JSON.stringify(stopMessage));
    }
  };

  return (
    <div>
      <h1>WebSocket Echo Test</h1>
      <button onClick={startTimer}>Start</button>
      <button onClick={stopTimer}>Stop</button>
      <button onClick={testLatency}>Test Latency</button>

      <ul>
        {messages.map((msg, i) => (
          <li key={i}>{msg}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
