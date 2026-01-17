import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import * as browsingApi from "@/services/browsingApi";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bot,
  ExternalLink,
  History,
  Loader2,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  User,
  X
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  name: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

const STORAGE_KEY = 'browsing_agent_sessions';

const loadSessions = (): ChatSession[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const sessions = JSON.parse(data);
      return sessions.map((s: ChatSession) => ({
        ...s,
        createdAt: new Date(s.createdAt),
        updatedAt: new Date(s.updatedAt),
        messages: s.messages.map((m: Message) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }))
      }));
    }
  } catch (e) {
    console.error('Failed to load sessions:', e);
  }
  return [];
};

const saveSessions = (sessions: ChatSession[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error('Failed to save sessions:', e);
  }
};

const getWelcomeMessage = (): Message => ({
  role: 'assistant',
  content: `👋 Hi! I'm your browsing assistant. I can help you analyze and fill web forms.

**How I work:**
1. 🔍 First, I'll analyze the form to see all fields
2. 📝 Then, I'll ask you for the required information
3. ✅ I'll confirm everything before submitting
4. 🚀 Finally, I'll fill and submit the form

Just paste a form URL and I'll guide you through it!`,
  timestamp: new Date()
});

const BrowsingAgent = () => {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([getWelcomeMessage()]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [backendSessionId, setBackendSessionId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load sessions on mount
  useEffect(() => {
    const loaded = loadSessions();
    setSessions(loaded);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getSessionName = (msgs: Message[]): string => {
    const userMsg = msgs.find(m => m.role === 'user');
    if (userMsg) {
      const text = userMsg.content.slice(0, 35);
      return text.length < userMsg.content.length ? text + '...' : text;
    }
    return 'New Chat';
  };

  // Use ref to always have latest sessions
  const sessionsRef = useRef<ChatSession[]>([]);
  
  useEffect(() => {
    sessionsRef.current = sessions;
  }, [sessions]);

  const saveCurrentSession = (msgs: Message[], sessionIdOverride?: string) => {
    // Save if there's at least one user message
    const hasUserMessage = msgs.some(m => m.role === 'user');
    if (!hasUserMessage) return;
    
    const sessionId = sessionIdOverride || currentSessionId || crypto.randomUUID();
    const currentSessions = sessionsRef.current;
    
    const session: ChatSession = {
      id: sessionId,
      name: getSessionName(msgs),
      messages: msgs,
      createdAt: currentSessions.find(s => s.id === sessionId)?.createdAt || new Date(),
      updatedAt: new Date()
    };

    const existingIndex = currentSessions.findIndex(s => s.id === sessionId);
    let updatedSessions;
    
    if (existingIndex >= 0) {
      updatedSessions = [...currentSessions];
      updatedSessions[existingIndex] = session;
    } else {
      updatedSessions = [session, ...currentSessions];
    }
    
    console.log('Saving session:', sessionId, 'Total sessions:', updatedSessions.length);
    
    setSessions(updatedSessions);
    saveSessions(updatedSessions);
    
    if (!currentSessionId) {
      setCurrentSessionId(sessionId);
    }
    
    return sessionId;
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    
    const newMessages = [...messages, {
      role: 'user' as const,
      content: userMessage,
      timestamp: new Date()
    }];
    setMessages(newMessages);
    
    // Save immediately when user sends message
    const savedSessionId = saveCurrentSession(newMessages);
    
    setIsLoading(true);

    try {
      const response = await browsingApi.sendChatMessage(userMessage, backendSessionId || undefined);
      
      if (!backendSessionId) {
        setBackendSessionId(response.session_id);
      }

      const finalMessages = [...newMessages, {
        role: 'assistant' as const,
        content: response.message,
        timestamp: new Date()
      }];
      setMessages(finalMessages);
      saveCurrentSession(finalMessages, savedSessionId);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive"
      });
      
      const errorMessages = [...newMessages, {
        role: 'assistant' as const,
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date()
      }];
      setMessages(errorMessages);
      saveCurrentSession(errorMessages, savedSessionId);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleNewChat = async () => {
    // Clear backend session to remove context from previous chat
    if (backendSessionId) {
      try {
        await browsingApi.deleteChatSession(backendSessionId);
      } catch {
        // Ignore errors when deleting session
      }
    }
    
    setCurrentSessionId(null);
    setBackendSessionId(null);
    setMessages([getWelcomeMessage()]);
    setShowHistory(false);
    toast({ title: "New Chat", description: "Started a fresh conversation" });
  };

  const handleLoadSession = async (session: ChatSession) => {
    // Clear backend session when switching chats to avoid context mixing
    if (backendSessionId) {
      try {
        await browsingApi.deleteChatSession(backendSessionId);
      } catch {
        // Ignore errors
      }
    }
    
    setCurrentSessionId(session.id);
    setBackendSessionId(null); // New backend session will be created on next message
    setMessages(session.messages);
    setShowHistory(false);
  };

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => {
      const updated = prev.filter(s => s.id !== sessionId);
      saveSessions(updated);
      return updated;
    });
    if (currentSessionId === sessionId) {
      handleNewChat();
    }
    toast({ title: "Deleted", description: "Chat session removed" });
  };

  const formatMessage = (content: string, isUser: boolean = false) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/(https?:\/\/[^\s<]+)/g, (url) => {
        const linkClass = isUser 
          ? 'text-white underline hover:opacity-80' 
          : 'text-[#8b6f47] hover:underline';
        return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="${linkClass}">${url}</a>`;
      })
      .replace(/\n/g, '<br/>');
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <Header />
      
      {/* History Sidebar */}
      {showHistory && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 z-50"
          onClick={() => setShowHistory(false)}
        >
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            className="absolute left-0 top-0 bottom-0 w-80 bg-white shadow-xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-semibold text-[#1e293b]">Chat History</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowHistory(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-2">
              <Button
                onClick={handleNewChat}
                className="w-full gap-2 bg-[#8b6f47] hover:bg-[#7a5f3a] text-white mb-2"
              >
                <Plus className="w-4 h-4" />
                New Chat
              </Button>
            </div>
            <div className="overflow-y-auto h-[calc(100vh-140px)]">
              {sessions.length === 0 ? (
                <p className="text-center text-[#94a3b8] py-8 text-sm">No saved chats yet</p>
              ) : (
                sessions.map(session => (
                  <div
                    key={session.id}
                    onClick={() => handleLoadSession(session)}
                    className={`p-3 mx-2 mb-1 rounded-lg cursor-pointer hover:bg-[#f1f5f9] group ${
                      currentSessionId === session.id ? 'bg-[#f1f5f9]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#1e293b] truncate">
                          {session.name}
                        </p>
                        <p className="text-xs text-[#94a3b8]">
                          {formatDate(session.updatedAt)} • {session.messages.length} messages
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={(e) => handleDeleteSession(session.id, e)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
      
      <main className="flex-1 pt-16 flex flex-col">
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col flex-1">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <Link to="/">
                <Button variant="ghost" className="gap-2 text-[#64748b] hover:text-[#1e293b] -ml-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Home
                </Button>
              </Link>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl px-4 h-10 border-[#e2e8f0] text-[#64748b]"
                  onClick={() => setShowHistory(true)}
                >
                  <History className="w-4 h-4" />
                  History {sessions.length > 0 && `(${sessions.length})`}
                </Button>
                <Button
                  className="gap-2 rounded-xl px-4 h-10 bg-[#8b6f47] hover:bg-[#7a5f3a] text-white"
                  onClick={handleNewChat}
                >
                  <MessageSquare className="w-4 h-4" />
                  New Chat
                </Button>
              </div>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-[#0f172a] mb-2">Browsing Agent</h1>
              <p className="text-[#64748b]">Chat with AI to analyze and fill web forms automatically</p>
            </div>
          </motion.div>

          {/* Chat Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 bg-white border border-[#e2e8f0] rounded-2xl shadow-sm flex flex-col overflow-hidden min-h-[500px]"
          >
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    message.role === 'user' ? 'bg-[#8b6f47] text-white' : 'bg-[#f1f5f9] text-[#64748b]'
                  }`}>
                    {message.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>
                  <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}>
                    <div className={`inline-block px-5 py-3 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-[#8b6f47] text-white rounded-tr-md'
                        : 'bg-[#f8f9fa] text-[#1e293b] rounded-tl-md'
                    }`}>
                      <div 
                        className="text-sm leading-relaxed whitespace-pre-wrap"
                        dangerouslySetInnerHTML={{ __html: formatMessage(message.content, message.role === 'user') }}
                      />
                    </div>
                    <div className={`text-xs text-[#94a3b8] mt-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#f1f5f9] flex items-center justify-center text-[#64748b]">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="bg-[#f8f9fa] px-5 py-3 rounded-2xl rounded-tl-md">
                    <div className="flex items-center gap-2 text-[#64748b]">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Thinking...</span>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-[#e2e8f0] p-4 bg-[#fafafa]">
              <div className="flex gap-3">
                <Input
                  ref={inputRef}
                  placeholder="Type your message... (e.g., 'Analyze the form at https://...')"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  className="flex-1 h-12 bg-white border-[#e2e8f0] rounded-xl"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isLoading}
                  className="h-12 px-6 bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-xl"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </Button>
              </div>
              <p className="text-xs text-[#94a3b8] mt-2 text-center">Powered by Strands AI • Press Enter to send</p>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-4 flex flex-wrap gap-2 justify-center">
            <Button variant="outline" size="sm" className="text-xs rounded-full" onClick={() => setInputValue("Analyze the form at ")}>
              🔍 Analyze a form
            </Button>
            <Button variant="outline" size="sm" className="text-xs rounded-full" onClick={() => setInputValue("Fill out the form at ")}>
              ✏️ Fill a form
            </Button>
            <Button variant="outline" size="sm" className="text-xs rounded-full" onClick={() => window.open("http://localhost:8003/docs", "_blank")}>
              <ExternalLink className="w-3 h-3 mr-1" />
              API Docs
            </Button>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default BrowsingAgent;
