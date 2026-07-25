// Hook: manages real-time collaboration session for a script
import { useEffect, useState, useCallback } from "react";
import { collabSocket, type WSEvent } from "@/lib/websocket";
import { useAuthStore } from "@/store/authStore";
import type { ActiveUser } from "@/types";

export function useCollaboration(scriptId: string) {
  const token = useAuthStore((s) => s.token);
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);

  useEffect(() => {
    if (!scriptId || !token) return;
    collabSocket.connect(scriptId, token);

    const off = collabSocket.on((event: WSEvent) => {
      if (event.type === "user_join") {
        setActiveUsers((prev) => [
          ...prev.filter((u) => u.userId !== event.userId),
          {
            userId: event.userId,
            user: { id: event.userId, name: event.userName, email: "", role: "writer", createdAt: "" },
            color: event.color,
            lastSeenAt: new Date().toISOString(),
          },
        ]);
      } else if (event.type === "user_leave") {
        setActiveUsers((prev) => prev.filter((u) => u.userId !== event.userId));
      }
    });

    return () => {
      off();
      collabSocket.disconnect();
    };
  }, [scriptId, token]);

  const sendCursorMove = useCallback(
    (line: number, ch: number) => {
      const userId = useAuthStore.getState().user?.id ?? "";
      collabSocket.send({ type: "cursor_move", userId, line, ch });
    },
    []
  );

  return { activeUsers, sendCursorMove };
}
