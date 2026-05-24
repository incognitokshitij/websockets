import { useEffect, useRef, useState } from "react";
import { Input, Button, List, Card, Tag, Space } from "antd";

type Message =
  | { type: "chat"; userId: number; text: string }
  | { type: "system"; text: string }
  | { type: "welcome"; userId: number };

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [myId, setMyId] = useState<number | null>(null);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);

    ws.onmessage = (event) => {
      const msg: Message = JSON.parse(event.data);
      if (msg.type === "welcome") {
        setMyId(msg.userId);
        return;
      }
      setMessages((prev) => [...prev, msg]);
    };

    return () => ws.close();
  }, []);

  const sendMessage = () => {
    if (!input.trim() || !wsRef.current) return;
    wsRef.current.send(input);
    setInput("");
  };

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: 16 }}>
      <Card
        title="WebSocket Chat"
        extra={
          <Space>
            <Tag color={connected ? "green" : "red"}>
              {connected ? "Connected" : "Disconnected"}
            </Tag>
            {myId && <Tag color="blue">You are User {myId}</Tag>}
          </Space>
        }
      >
        <List
          bordered
          style={{ height: 400, overflowY: "auto", marginBottom: 16 }}
          dataSource={messages}
          renderItem={(msg, i) => (
            <List.Item key={i}>
              {msg.type === "system" ? (
                <span style={{ color: "#888", fontStyle: "italic" }}>
                  {msg.text}
                </span>
              ) : msg.type === "chat" ? (
                <span>
                  <Tag color={msg.userId === myId ? "blue" : "purple"}>
                    User {msg.userId}
                  </Tag>
                  {msg.text}
                </span>
              ) : null}
            </List.Item>
          )}
        />
        <Space.Compact style={{ width: "100%" }}>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onPressEnter={sendMessage}
            placeholder="Type a message…"
            disabled={!connected}
          />
          <Button type="primary" onClick={sendMessage} disabled={!connected}>
            Send
          </Button>
        </Space.Compact>
      </Card>
    </div>
  );
}

export default App;
