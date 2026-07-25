// Hook: streams responses from a Creator Agent with SSE
import { useState, useCallback } from "react";
import { useAuthStore } from "@/store/authStore";
import type { AgentType } from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface UseAgentChatReturn {
  messages: AgentMessage[];
  isStreaming: boolean;
  sendMessage: (text: string, agentType: AgentType, scriptId?: string) => Promise<void>;
}

export interface AgentMessage {
  role: "user" | "agent";
  agentType?: AgentType;
  content: string;
}

export function useAgentChat(projectId: string): UseAgentChatReturn {
  const token = useAuthStore((s) => s.token);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const sendMessage = useCallback(
    async (text: string, agentType: AgentType, scriptId?: string) => {
      setMessages((prev) => [...prev, { role: "user", content: text }]);
      setIsStreaming(true);

      try {
        const res = await fetch(
          `${BASE_URL}/api/v1/projects/${projectId}/agents/${agentType}/chat`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ message: text, script_id: scriptId }),
          }
        );

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        let agentMsg = "";

        // Add placeholder agent message
        setMessages((prev) => [
          ...prev,
          { role: "agent", agentType, content: "" },
        ]);

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value);
            agentMsg += chunk;
            // Update last message in place for streaming effect
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "agent",
                agentType,
                content: agentMsg,
              };
              return updated;
            });
          }
        }
      } catch (err) {
        console.error("Agent chat error", err);
      } finally {
        setIsStreaming(false);
      }
    },
    [projectId, token]
  );

  return { messages, isStreaming, sendMessage };
}
