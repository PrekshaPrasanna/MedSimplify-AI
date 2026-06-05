import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Bot, User, Mic } from "lucide-react";
import { chatAssistant } from "../api";
import { useSpeechTools } from "../hooks/useSpeechTools";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function ChatAssistant({ context }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: "Hi! I'm your MedSimplify AI Assistant. How can I help you today?" }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);
  
  const { hasRecognition, isListening, startListening } = useSpeechTools();

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  async function sendMessage(e) {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const response = await chatAssistant({ message: userMsg, history: messages.slice(-6), context });
      setMessages(prev => [...prev, { role: "assistant", content: response.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I am having trouble answering right now." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button 
          onClick={() => setOpen(true)}
          className="fixed bottom-8 right-28 z-50 h-16 w-16 bg-[#2a2d43] rounded-full shadow-neumorphic-dark flex items-center justify-center border border-white/10 hover:scale-105 active:scale-95 transition-all group"
        >
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-[10px] animate-pulse-glow"></div>
          <MessageSquare className="h-7 w-7 text-primary relative z-10 group-hover:drop-shadow-[0_0_10px_rgba(0,240,255,0.8)]" />
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-28 right-8 z-50 w-full sm:w-[400px] h-[600px] max-h-[75vh] rounded-[32px] bg-[#f4f7fc] border border-white shadow-neumorphic-light flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-[#e6edf8] bg-white flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                  <Bot className="h-5 w-5 text-primary drop-shadow-sm" />
                </div>
                <div>
                  <h3 className="font-black text-[#2a2d43] text-lg">{t("chat.title")}</h3>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span> Online
                  </p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="h-8 w-8 rounded-full bg-[#e6edf8] flex items-center justify-center text-[#2a2d43] hover:bg-white shadow-inner">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4" ref={chatRef}>
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-[20px] p-4 ${msg.role === 'user' ? 'bg-primary text-[#0f111a] rounded-br-none shadow-[0_5px_15px_rgba(0,240,255,0.3)]' : 'bg-white text-[#4b5563] rounded-bl-none border border-[#e6edf8] shadow-sm'}`}>
                    <p className="text-sm font-semibold leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white rounded-[20px] rounded-bl-none p-4 border border-[#e6edf8] shadow-sm flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce"></div>
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-75"></div>
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-150"></div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <form onSubmit={sendMessage} className="p-4 bg-white border-t border-[#e6edf8] flex items-center gap-2">
              {hasRecognition && (
                <button
                  type="button"
                  onClick={() => startListening(setInput)}
                  className={`h-12 w-12 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${isListening ? 'bg-red-100 text-red-500 shadow-inner' : 'bg-[#e6edf8] text-[#2a2d43] hover:bg-[#f4f7fc] shadow-sm'}`}
                >
                  <Mic className={`h-5 w-5 ${isListening ? 'animate-pulse' : ''}`} />
                </button>
              )}
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("chat.typeMessage")}
                className="flex-1 h-12 rounded-full bg-[#f4f7fc] px-5 text-sm font-medium text-[#2a2d43] outline-none border border-transparent focus:bg-white focus:border-primary/40 focus:ring-2 focus:ring-primary/20 shadow-inner"
              />
              <button 
                type="submit" 
                disabled={!input.trim()}
                className="h-12 w-12 rounded-full bg-[#2a2d43] text-primary flex items-center justify-center flex-shrink-0 shadow-neumorphic-dark disabled:opacity-50 disabled:scale-100 hover:scale-105 active:scale-95 transition-all"
              >
                <Send className="h-5 w-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
