import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deepApi } from "@/services/deepApi";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Loader2,
    MessageSquare,
    Send,
    Sparkles,
    User
} from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import remarkGfm from "remark-gfm";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const ChatAgent = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentQuery = inputMessage;
    setInputMessage("");
    setIsLoading(true);

    try {
      const result = await deepApi.research(currentQuery);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: result.response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error while processing your request. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <Header />
      
      <main className="pt-16 flex-1 flex flex-col">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col flex-1 w-full">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Link to="/">
              <Button
                variant="ghost"
                className="gap-2 text-[#64748b] hover:text-[#1e293b] hover:bg-transparent -ml-2 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
          </motion.div>

          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-5xl font-bold text-[#0f172a] mb-3 tracking-tight">Deep Research</h1>
                <p className="text-lg text-[#64748b] font-normal">
                  Interactive legal research with conversational AI intelligence.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Chat Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 bg-white border border-[#e2e8f0] rounded-xl shadow-sm flex flex-col overflow-hidden"
          >
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-20">
                  <div className="w-20 h-20 rounded-2xl bg-[#8b6f47]/10 flex items-center justify-center mb-6">
                    <Sparkles className="w-10 h-10 text-[#8b6f47]" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#0f172a] mb-3">
                    Start Your Research
                  </h3>
                  <p className="text-[#64748b] max-w-md leading-relaxed">
                    Ask me anything about legal research, case analysis, or any topic you'd like to explore.
                  </p>
                </div>
              ) : (
                <>
                  {messages.map((message, index) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {message.role === 'assistant' && (
                        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#8b6f47] flex items-center justify-center">
                          <Sparkles className="w-5 h-5 text-white" />
                        </div>
                      )}
                      
                      <div className={`flex flex-col max-w-[70%] ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`rounded-2xl px-5 py-3 ${
                            message.role === 'user'
                              ? 'bg-[#8b6f47] text-white'
                              : 'bg-[#f8f9fa] text-[#0f172a] border border-[#e2e8f0]'
                          }`}
                        >
                          {message.role === 'user' ? (
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">
                              {message.content}
                            </p>
                          ) : (
                            <div className="markdown-content">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {message.content}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-[#94a3b8] mt-1.5 px-2">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>

                      {message.role === 'user' && (
                        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#e2e8f0] flex items-center justify-center">
                          <User className="w-5 h-5 text-[#64748b]" />
                        </div>
                      )}
                    </motion.div>
                  ))}

                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-4 justify-start"
                    >
                      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#8b6f47] flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex flex-col">
                        <div className="rounded-2xl px-5 py-3 bg-[#f8f9fa] border border-[#e2e8f0]">
                          <div className="flex gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#8b6f47] animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 rounded-full bg-[#8b6f47] animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 rounded-full bg-[#8b6f47] animate-bounce" style={{ animationDelay: '300ms' }}></div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t border-[#e2e8f0] p-4 bg-[#f8f9fa]">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94a3b8]" />
                  <Input
                    type="text"
                    placeholder="Ask me anything..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    disabled={isLoading}
                    className="w-full pl-12 pr-4 h-12 bg-white border border-[#e2e8f0] rounded-xl text-base placeholder:text-[#94a3b8] focus:border-[#8b6f47] focus:ring-2 focus:ring-[#8b6f47]/20 disabled:opacity-50"
                  />
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="gap-2 bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-xl px-6 h-12 font-medium disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-[#94a3b8] mt-2 text-center">
                Press <kbd className="px-2 py-0.5 bg-white rounded text-[#64748b] border border-[#e2e8f0]">Enter</kbd> to send, <kbd className="px-2 py-0.5 bg-white rounded text-[#64748b] border border-[#e2e8f0]">Shift + Enter</kbd> for new line
              </p>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default ChatAgent;
