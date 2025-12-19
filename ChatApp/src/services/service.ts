import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

let stompClient: Client | null = null;

export const connectSocket = (
  room: string,
  onMessage: (msg: any) => void,
  onPrivateMessage?: (msg: any) => void,
  userId?: string
) => {
  if (stompClient?.connected) {
    stompClient.deactivate();
  }

  stompClient = new Client({
    webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
    reconnectDelay: 5000,
    debug: (str) => console.log(str),

    onConnect: () => {
      console.log("WebSocket connected");

      // Subscribe to room messages
      stompClient?.subscribe(`/topic/message/${room}`, (message) => {
        onMessage(JSON.parse(message.body));
      });

      // Subscribe to private messages if userId provided
      if (userId && onPrivateMessage) {
        stompClient?.subscribe(
          `/user/queue/privateMessage/${room}`,
          (message) => {
            onPrivateMessage(JSON.parse(message.body));
          }
        );
      }
    },
  });

  stompClient.activate();
};

export const sendChatMessage = (
  room: string,
  name: string,
  message: string
) => {
  if (!stompClient || !stompClient.connected) {
    console.error("WebSocket not connected");
    return;
  }

  stompClient.publish({
    destination: `/app/chat/${room}`,
    body: JSON.stringify({ name, message }),
  });
};

export const sendPrivateMessage = (
  room: string,
  userId: string,
  name: string,
  message: string
) => {
  if (!stompClient || !stompClient.connected) {
    console.error("WebSocket not connected");
    return;
  }

  stompClient.publish({
    destination: `/app/privateChat/${room}/${userId}`,
    body: JSON.stringify({ name, message }),
  });
};

export const disconnectSocket = () => {
  if (stompClient) {
    stompClient.deactivate();
  }
};
