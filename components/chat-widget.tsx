"use client";

import { MessageSquare, X, Send } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Array<{id: string, role: string, content: string}>>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = { id: Date.now().toString(), role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] })
      });

      if (!response.ok) throw new Error("Network response was not ok");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      const botMsgId = Date.now().toString() + "-ai";
      
      setMessages((prev) => [...prev, { id: botMsgId, role: "assistant", content: "" }]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          setMessages((prev) => 
            prev.map(m => m.id === botMsgId ? { ...m, content: m.content + chunk } : m)
          );
        }
      }
    } catch (error) {
      console.error(error);
    }
    
    setIsLoading(false);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 bg-[var(--primary-gold)] rounded-full flex items-center justify-center text-white shadow-lg shadow-black/20 hover:scale-105 transition-transform"
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-80 sm:w-96 h-[500px] z-50 bg-white/80 dark:bg-black/40 backdrop-blur-xl rounded-3xl shadow-[0_0_40px_rgba(0,0,0,0.1)] dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-black/10 dark:border-white/10 flex flex-col overflow-hidden"
          >
            <div className="bg-[var(--primary-gold)]/20 dark:bg-[var(--primary-gold)]/10 p-5 border-b border-[var(--primary-gold)]/30 backdrop-blur-md">
              <h3 className="font-serif font-semibold text-lg text-black dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--primary-gold)] animate-pulse"></span>
                Perry D. Assistant
              </h3>
              <p className="text-xs opacity-70 mt-1 dark:text-white text-black">Ask about appointments or products</p>
            </div>

            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 bg-transparent bg-gradient-to-b from-transparent to-black/5 dark:to-white/5">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 text-sm mt-10">
                  Welcome to Perry D. Beauty Studio. How can I help you today?
                </div>
              )}
              {messages.map((m: any, index: number) => (
                <div
                  key={m.id || index.toString() + m.content.substring(0, 5)}
                  className={`max-w-[80%] rounded-2xl px-5 py-3 text-sm whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-[var(--primary-gold)] self-end text-white shadow-md font-medium"
                      : "bg-black/5 dark:bg-white/10 self-start border border-black/10 dark:border-white/10 backdrop-blur-md"
                  }`}
                >
                  {m.content}
                </div>
              ))}
              {isLoading && messages.length > 0 && messages[messages.length - 1].role === "user" && (
                <div className="bg-white dark:bg-[#2A2A2A] self-start border border-black/5 dark:border-white/5 rounded-2xl px-4 py-2 text-sm text-gray-400 animate-pulse">
                  Typing...
                </div>
              )}
            </div>

            <div className="p-4 bg-transparent border-t border-black/10 dark:border-white/10 shrink-0">
              <form onSubmit={handleSubmit} className="flex gap-2 relative">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 rounded-full border border-black/10 dark:border-white/10 px-5 py-3 text-sm bg-black/5 dark:bg-white/5 backdrop-blur-md focus:outline-none focus:border-[var(--primary-gold)] transition-colors pr-12"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="absolute right-1.5 top-1.5 bottom-1.5 aspect-square rounded-full bg-[var(--primary-gold)] text-white flex items-center justify-center disabled:opacity-50 hover:brightness-110 transition-all"
                >
                  <Send className="w-4 h-4 ml-[-2px]" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
