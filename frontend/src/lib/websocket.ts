// WebSocket client for real-time script collaboration
// Wraps Socket.io or native WebSocket depending on env

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000";

export type WSEvent =
  | { type: "cursor_move"; userId: string; line: number; ch: number }
  | { type: "content_update"; userId: string; delta: object; version: number }
  | { type: "user_join"; userId: string; userName: string; color: string }
  | { type: "user_leave"; userId: string };

type WSHandler = (event: WSEvent) => void;

export class ScriptCollabSocket {
  private ws: WebSocket | null = null;
  private handlers: WSHandler[] = [];

  connect(scriptId: string, token: string): void {
    this.ws = new WebSocket(`${WS_URL}/ws/scripts/${scriptId}?token=${token}`);
    this.ws.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data) as WSEvent;
        this.handlers.forEach((h) => h(event));
      } catch (_) {}
    };
  }

  send(event: WSEvent): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(event));
    }
  }

  on(handler: WSHandler): () => void {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = null;
  }
}

export const collabSocket = new ScriptCollabSocket();
