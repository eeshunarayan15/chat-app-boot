import { useEffect, useState } from "react";
import {
  connectSocket,
  sendChatMessage,
  sendPrivateMessage,
  disconnectSocket,
} from "./services/service";

type ChatMessage = {
  name: string;
  message: string;
  timeStamp: string;
};

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [privateMessages, setPrivateMessages] = useState<ChatMessage[]>([]);

  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [userId, setUserId] = useState("");
  const [text, setText] = useState("");
  const [privateText, setPrivateText] = useState("");
  const [targetUserId, setTargetUserId] = useState("");

  const [isConnected, setIsConnected] = useState(false);

  const connect = () => {
    if (!room || !name) {
      alert("Please enter your name and room ID");
      return;
    }

    connectSocket(
      room,
      (msg: ChatMessage) => {
        setMessages((prev) => [...prev, msg]);
      },
      userId
        ? (msg: ChatMessage) => {
            setPrivateMessages((prev) => [...prev, msg]);
          }
        : undefined,
      userId || undefined
    );

    setIsConnected(true);
  };

  const disconnect = () => {
    disconnectSocket();
    setIsConnected(false);
    setMessages([]);
    setPrivateMessages([]);
  };

  const sendPublic = () => {
    if (!text || !isConnected) return;
    sendChatMessage(room, name, text);
    setText("");
  };

  const sendPrivate = () => {
    if (!privateText || !targetUserId || !isConnected) return;
    sendPrivateMessage(room, targetUserId, name, privateText);
    setPrivateText("");
  };

  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);

  return (
    <div style={{ padding: 20, fontFamily: "system-ui" }}>
      <h2>WebSocket Chat</h2>

      {!isConnected ? (
        <div
          style={{
            marginBottom: 20,
            padding: 20,
            background: "#f5f5f5",
            borderRadius: 8,
          }}
        >
          <h3>Connect to Chat</h3>
          <div style={{ marginBottom: 10 }}>
            <input
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ padding: 8, marginRight: 10, width: 200 }}
            />
          </div>
          <div style={{ marginBottom: 10 }}>
            <input
              placeholder="Room ID"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              style={{ padding: 8, marginRight: 10, width: 200 }}
            />
          </div>
          <div style={{ marginBottom: 10 }}>
            <input
              placeholder="Your User ID (optional, for private messages)"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              style={{ padding: 8, marginRight: 10, width: 200 }}
            />
          </div>
          <button
            onClick={connect}
            style={{
              padding: "8px 16px",
              background: "#007bff",
              color: "white",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            Connect
          </button>
        </div>
      ) : (
        <>
          <div
            style={{
              marginBottom: 20,
              padding: 10,
              background: "#e8f5e9",
              borderRadius: 4,
            }}
          >
            <strong>Connected as:</strong> {name} | <strong>Room:</strong>{" "}
            {room}
            {userId && (
              <>
                {" "}
                | <strong>User ID:</strong> {userId}
              </>
            )}
            <button
              onClick={disconnect}
              style={{
                marginLeft: 20,
                padding: "4px 12px",
                background: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: "pointer",
              }}
            >
              Disconnect
            </button>
          </div>

          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
          >
            {/* Public Chat */}
            <div
              style={{ border: "1px solid #ddd", borderRadius: 8, padding: 20 }}
            >
              <h3>Room Chat</h3>
              <div style={{ marginBottom: 10 }}>
                <input
                  placeholder="Type a message..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendPublic()}
                  style={{
                    padding: 8,
                    width: "calc(100% - 80px)",
                    marginRight: 10,
                  }}
                />
                <button
                  onClick={sendPublic}
                  style={{
                    padding: 8,
                    background: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: 4,
                    cursor: "pointer",
                  }}
                >
                  Send
                </button>
              </div>

              <div
                style={{
                  maxHeight: 400,
                  overflowY: "auto",
                  border: "1px solid #eee",
                  padding: 10,
                  borderRadius: 4,
                  background: "#fafafa",
                }}
              >
                {messages.length === 0 ? (
                  <p style={{ color: "#999" }}>No messages yet...</p>
                ) : (
                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {messages.map((m, i) => (
                      <li
                        key={i}
                        style={{
                          marginBottom: 10,
                          padding: 8,
                          background: "white",
                          borderRadius: 4,
                        }}
                      >
                        <strong style={{ color: "#007bff" }}>{m.name}</strong>:{" "}
                        {m.message}
                        <div
                          style={{ fontSize: 11, color: "#999", marginTop: 4 }}
                        >
                          {m.timeStamp}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Private Chat */}
            <div
              style={{ border: "1px solid #ddd", borderRadius: 8, padding: 20 }}
            >
              <h3>Private Messages</h3>
              <div style={{ marginBottom: 10 }}>
                <input
                  placeholder="Target User ID"
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  style={{ padding: 8, width: "100%", marginBottom: 8 }}
                />
                <input
                  placeholder="Private message..."
                  value={privateText}
                  onChange={(e) => setPrivateText(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendPrivate()}
                  style={{
                    padding: 8,
                    width: "calc(100% - 80px)",
                    marginRight: 10,
                  }}
                />
                <button
                  onClick={sendPrivate}
                  style={{
                    padding: 8,
                    background: "#6f42c1",
                    color: "white",
                    border: "none",
                    borderRadius: 4,
                    cursor: "pointer",
                  }}
                >
                  Send
                </button>
              </div>

              <div
                style={{
                  maxHeight: 400,
                  overflowY: "auto",
                  border: "1px solid #eee",
                  padding: 10,
                  borderRadius: 4,
                  background: "#fafafa",
                }}
              >
                {privateMessages.length === 0 ? (
                  <p style={{ color: "#999" }}>No private messages yet...</p>
                ) : (
                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {privateMessages.map((m, i) => (
                      <li
                        key={i}
                        style={{
                          marginBottom: 10,
                          padding: 8,
                          background: "#f8f3ff",
                          borderRadius: 4,
                        }}
                      >
                        <strong style={{ color: "#6f42c1" }}>{m.name}</strong>:{" "}
                        {m.message}
                        <div
                          style={{ fontSize: 11, color: "#999", marginTop: 4 }}
                        >
                          {m.timeStamp}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
