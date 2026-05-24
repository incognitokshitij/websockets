import { WebSocketServer, WebSocket } from "ws";

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

let userCount = 0;

wss.on("connection", (socket) => {
  userCount++;
  const userId = userCount;
  console.log(`User ${userId} connected. Total: ${wss.clients.size}`);

  socket.send(JSON.stringify({ type: "welcome", userId }));
  broadcast({ type: "system", text: `User ${userId} joined` }, socket);

  socket.on("message", (raw) => {
    const text = raw.toString();
    console.log(`User ${userId}: ${text}`);
    broadcast({ type: "chat", userId, text });
  });

  socket.on("close", () => {
    console.log(`User ${userId} disconnected. Total: ${wss.clients.size}`);
    broadcast({ type: "system", text: `User ${userId} left` });
  });
});

function broadcast(message: object, exclude?: WebSocket) {
  const data = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client !== exclude) {
      client.send(data);
    }
  });
}

console.log(`WebSocket server running on ws://localhost:${PORT}`);
