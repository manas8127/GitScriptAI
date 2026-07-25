"use client";
// Multi-agent chat interface: select agent type, send message, stream response
import { useState } from "react";
import type { AgentType, AgentResponse } from "@/types";

interface Props {
  projectId: string;
}

const AGENTS: { type: AgentType; label: string; description: string; color: string }[] = [
  { type: "director", label: "Director", description: "Narrative arc & pacing", color: "bg-orange-500" },
  { type: "editor", label: "Editor", description: "Dialogue & prose quality", color: "bg-blue-500" },
  { type: "producer", label: "Producer", description: "Budget & feasibility", color: "bg-green-500" },
  { type: "marketing", label: "Marketing", description: "Hook & audience appeal", color: "bg-pink-500" },
  { type: "localization", label: "L10n", description: "Cultural adaptation", color: "bg-violet-500" },
];

interface Message {
  role: "user" | "agent";
  agentType?: AgentType;
  content: string;
}

export default function AgentChatPanel({ projectId }: Props) {
  const [activeAgent, setActiveAgent] = useState<AgentType>("director");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { role: "user", content: input }]);
    setInput("");
    setIsStreaming(true);
    // API call wired in useAgentChat hook
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg flex flex-col overflow-hidden" style={{ height: 480 }}>
      {/* Agent selector */}
      <div className="flex gap-1 p-3 border-b border-zinc-800 overflow-x-auto">
        {AGENTS.map((a) => (
          <button
            key={a.type}
            onClick={() => setActiveAgent(a.type)}
            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              activeAgent === a.type
                ? `${a.color} text-white`
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Message thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-zinc-500 text-sm text-center mt-6">
            Ask the {activeAgent} agent anything about your script...
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                m.role === "user"
                  ? "bg-orange-500 text-white"
                  : "bg-zinc-800 text-zinc-200"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {isStreaming && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 px-3 py-2 rounded-lg">
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-zinc-800 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder={`Ask ${activeAgent} agent...`}
        />
        <button
          onClick={sendMessage}
          className="px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-md text-sm"
        >
          Send
        </button>
      </div>
    </div>
  );
}
