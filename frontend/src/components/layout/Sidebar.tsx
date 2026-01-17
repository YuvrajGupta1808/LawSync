import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageSquare, 
  Plus, 
  Search, 
  Clock, 
  Star, 
  Trash2,
  ChevronRight,
  FolderOpen
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Conversation {
  id: string;
  title: string;
  preview: string;
  timestamp: string;
  starred: boolean;
  type: "scout" | "browsing" | "multi-agent";
}

const mockConversations: Conversation[] = [
  {
    id: "1",
    title: "Contract Review - TechCorp Agreement",
    preview: "Analyzing terms and conditions...",
    timestamp: "2 hours ago",
    starred: true,
    type: "scout",
  },
  {
    id: "2",
    title: "IP Law Research - Patent Filing",
    preview: "Searching relevant case law...",
    timestamp: "5 hours ago",
    starred: false,
    type: "browsing",
  },
  {
    id: "3",
    title: "Multi-Party Negotiation Analysis",
    preview: "Coordinating agents for review...",
    timestamp: "Yesterday",
    starred: true,
    type: "multi-agent",
  },
  {
    id: "4",
    title: "Employment Law Compliance Check",
    preview: "Reviewing HR policies...",
    timestamp: "2 days ago",
    starred: false,
    type: "scout",
  },
  {
    id: "5",
    title: "Real Estate Due Diligence",
    preview: "Property documentation review...",
    timestamp: "3 days ago",
    starred: false,
    type: "browsing",
  },
];

const typeColors = {
  scout: "bg-bronze/20 text-bronze",
  browsing: "bg-gold/20 text-gold",
  "multi-agent": "bg-accent/20 text-accent",
};

const Sidebar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeConversation, setActiveConversation] = useState<string | null>("1");
  const [isCollapsed, setIsCollapsed] = useState(false);

  const filteredConversations = mockConversations.filter((conv) =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={`h-full bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 ${
        isCollapsed ? "w-16" : "w-80"
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <motion.div 
          className="flex items-center justify-between"
          whileHover={{ scale: 1.01 }}
        >
          <Button
            className={`btn-bronze w-full justify-center gap-2 rounded-xl ${isCollapsed ? "px-3" : ""}`}
          >
            <Plus className="w-4 h-4" />
            {!isCollapsed && <span>New Conversation</span>}
          </Button>
        </motion.div>

        {/* Search */}
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-3 relative"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-sidebar-accent border-0 rounded-xl"
            />
          </motion.div>
        )}
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
        {!isCollapsed && (
          <>
            {/* Starred Section */}
            <div className="mb-4">
              <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <Star className="w-3 h-3" />
                <span>Starred</span>
              </div>
              <AnimatePresence>
                {filteredConversations
                  .filter((conv) => conv.starred)
                  .map((conversation, index) => (
                    <ConversationItem
                      key={conversation.id}
                      conversation={conversation}
                      isActive={activeConversation === conversation.id}
                      onClick={() => setActiveConversation(conversation.id)}
                      delay={index * 0.05}
                    />
                  ))}
              </AnimatePresence>
            </div>

            {/* Recent Section */}
            <div>
              <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <Clock className="w-3 h-3" />
                <span>Recent</span>
              </div>
              <AnimatePresence>
                {filteredConversations
                  .filter((conv) => !conv.starred)
                  .map((conversation, index) => (
                    <ConversationItem
                      key={conversation.id}
                      conversation={conversation}
                      isActive={activeConversation === conversation.id}
                      onClick={() => setActiveConversation(conversation.id)}
                      delay={index * 0.05}
                    />
                  ))}
              </AnimatePresence>
            </div>
          </>
        )}

        {isCollapsed && (
          <div className="flex flex-col items-center gap-2 pt-2">
            {filteredConversations.slice(0, 5).map((conv) => (
              <motion.button
                key={conv.id}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  activeConversation === conv.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-sidebar-accent text-sidebar-foreground"
                }`}
                onClick={() => setActiveConversation(conv.id)}
              >
                <MessageSquare className="w-4 h-4" />
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-center"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <ChevronRight
            className={`w-4 h-4 transition-transform ${isCollapsed ? "" : "rotate-180"}`}
          />
        </Button>
      </div>
    </motion.aside>
  );
};

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
  delay: number;
}

const ConversationItem = ({ conversation, isActive, onClick, delay }: ConversationItemProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ delay }}
      className={`conversation-item group ${isActive ? "active" : ""}`}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start gap-3">
        <div className="mt-1">
          <MessageSquare className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                typeColors[conversation.type]
              }`}
            >
              {conversation.type}
            </span>
          </div>
          <h4 className="text-sm font-medium text-foreground truncate">
            {conversation.title}
          </h4>
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {conversation.preview}
          </p>
          <span className="text-[10px] text-muted-foreground mt-1 block">
            {conversation.timestamp}
          </span>
        </div>
        {isHovered && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};

export default Sidebar;
