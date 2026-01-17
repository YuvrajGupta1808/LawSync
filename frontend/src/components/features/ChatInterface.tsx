import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getAgentMode } from "@/config/agents";
import { AnimatePresence, motion } from "framer-motion";
import {
    Bot,
    Copy,
    ExternalLink,
    Globe,
    Paperclip,
    RefreshCw,
    Send,
    Sparkles,
    ThumbsDown,
    ThumbsUp,
    User as UserIcon
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  sources?: { title: string; url: string }[];
  isTyping?: boolean;
}

interface ChatInterfaceProps {
  mode: string;
}

const ChatInterface = ({ mode }: ChatInterfaceProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const config = getAgentMode(mode);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Based on your query about "${input.slice(0, 50)}...", I've analyzed relevant legal sources and found the following insights:\n\n**Key Findings:**\n\n1. **Precedent Analysis**: Multiple cases support this interpretation under current jurisdiction.\n\n2. **Regulatory Framework**: The applicable regulations include sections 12-15 of the relevant statutes.\n\n3. **Recommendations**: Consider reviewing the highlighted sources for detailed provisions.\n\nWould you like me to dive deeper into any specific aspect?`,
        timestamp: new Date(),
        sources: [
          { title: "Legal Database - Case Law", url: "https://example.com/case1" },
          { title: "Regulatory Guidelines 2024", url: "https://example.com/reg" },
          { title: "Industry Standards Report", url: "https://example.com/report" },
        ],
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col h-full bg-card rounded-2xl border border-border overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-gradient-to-r from-secondary/50 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{config.icon}</span>
            <div>
              <h2 className="font-serif text-lg font-semibold text-foreground">
                {config.title}
              </h2>
              <p className="text-xs text-muted-foreground">{config.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
        {messages.length === 0 ? (
          <EmptyState config={config} />
        ) : (
          <AnimatePresence>
            {messages.map((message, index) => (
              <MessageBubble key={message.id} message={message} index={index} />
            ))}
          </AnimatePresence>
        )}
        
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-start gap-4 mb-6"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div className="flex items-center gap-2 py-3 px-4 bg-secondary rounded-2xl">
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-2 h-2 bg-primary rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                className="w-2 h-2 bg-primary rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                className="w-2 h-2 bg-primary rounded-full"
              />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-secondary/30">
        <div className="relative">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={config.placeholder}
            className="min-h-[60px] max-h-[200px] pr-24 resize-none rounded-xl border-2 border-transparent focus:border-primary/30 bg-card"
            rows={2}
          />
          <div className="absolute right-2 bottom-2 flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <Paperclip className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <Sparkles className="w-4 h-4" />
            </Button>
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="h-8 w-8 rounded-lg btn-bronze p-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </motion.div>
  );
};

const EmptyState = ({ config }: { config: { title: string; subtitle: string; placeholder: string; icon: string } }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="h-full flex flex-col items-center justify-center text-center px-6"
  >
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 3, repeat: Infinity }}
      className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-6"
    >
      <span className="text-4xl">{config.icon}</span>
    </motion.div>
    <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
      Start Your Legal Research
    </h3>
    <p className="text-sm text-muted-foreground max-w-md mb-6">
      {config.placeholder}
    </p>
    <div className="grid grid-cols-2 gap-3 w-full max-w-md">
      {[
        "Review a contract",
        "Research case law",
        "Compliance check",
        "Legal analysis",
      ].map((suggestion) => (
        <motion.button
          key={suggestion}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="px-4 py-3 text-sm text-muted-foreground bg-secondary hover:bg-secondary/80 rounded-xl transition-colors text-left"
        >
          {suggestion}
        </motion.button>
      ))}
    </div>
  </motion.div>
);

const MessageBubble = ({ message, index }: { message: Message; index: number }) => {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`flex items-start gap-4 mb-6 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-foreground"
        }`}
      >
        {isUser ? <UserIcon className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </div>
      
      <div className={`flex-1 ${isUser ? "text-right" : ""}`}>
        <div
          className={`inline-block max-w-[85%] px-5 py-4 rounded-2xl ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-secondary text-secondary-foreground rounded-tl-sm"
          }`}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-left">
            {message.content}
          </p>
        </div>

        {/* Sources */}
        {message.sources && message.sources.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-3 space-y-2"
          >
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Globe className="w-3 h-3" />
              Sources
            </p>
            {message.sources.map((source, i) => (
              <motion.a
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-primary hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                {source.title}
              </motion.a>
            ))}
          </motion.div>
        )}

        {/* Actions */}
        {!isUser && (
          <div className="flex items-center gap-2 mt-3">
            <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground hover:text-foreground">
              <Copy className="w-3 h-3 mr-1" />
              <span className="text-xs">Copy</span>
            </Button>
            <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground hover:text-foreground">
              <ThumbsUp className="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground hover:text-foreground">
              <ThumbsDown className="w-3 h-3" />
            </Button>
          </div>
        )}

        <p className="text-[10px] text-muted-foreground mt-2">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </motion.div>
  );
};

export default ChatInterface;
