import { useEffect, useRef, useState } from "react";

function App() {
  const socketRef: React.RefObject<WebSocket | null> = useRef(null);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080/ws");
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

  const sendMessage = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: "as",
        payload: {
          user: "abc"
        }
      }
      socketRef.current.send(JSON.stringify(message));
    }
  };

  return (
    <div>
      <h1>WebSocket Echo Test</h1>
      <button onClick={sendMessage}>Send Message</button>

      <ul>
        {messages.map((msg, i) => (
          <li key={i}>{msg}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;