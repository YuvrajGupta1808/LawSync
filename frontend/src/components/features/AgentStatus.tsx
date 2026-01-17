import { motion } from "framer-motion";
import { 
  Activity, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Cpu,
  Search,
  Globe,
  Users
} from "lucide-react";

interface Agent {
  id: string;
  name: string;
  status: "active" | "idle" | "processing" | "error";
  icon: React.ElementType;
  lastActivity: string;
  tasksCompleted: number;
}

const agents: Agent[] = [
  {
    id: "scout",
    name: "Scout Agent",
    status: "active",
    icon: Search,
    lastActivity: "Analyzing sources...",
    tasksCompleted: 24,
  },
  {
    id: "browsing",
    name: "Browsing Agent",
    status: "processing",
    icon: Globe,
    lastActivity: "Fetching results...",
    tasksCompleted: 18,
  },
  {
    id: "coordinator",
    name: "Coordinator",
    status: "idle",
    icon: Users,
    lastActivity: "Awaiting tasks",
    tasksCompleted: 42,
  },
];

const statusConfig = {
  active: {
    color: "text-green-500",
    bg: "bg-green-500/10",
    icon: CheckCircle,
    label: "Active",
  },
  idle: {
    color: "text-muted-foreground",
    bg: "bg-muted",
    icon: Clock,
    label: "Idle",
  },
  processing: {
    color: "text-accent",
    bg: "bg-accent/10",
    icon: Activity,
    label: "Processing",
  },
  error: {
    color: "text-destructive",
    bg: "bg-destructive/10",
    icon: AlertCircle,
    label: "Error",
  },
};

const AgentStatus = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-card rounded-2xl border border-border p-5"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold text-foreground">
              Agent Status
            </h3>
            <p className="text-xs text-muted-foreground">Real-time monitoring</p>
          </div>
        </div>
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-2 h-2 rounded-full bg-green-500"
        />
      </div>

      <div className="space-y-3">
        {agents.map((agent, index) => {
          const status = statusConfig[agent.status];
          const StatusIcon = status.icon;
          const AgentIcon = agent.icon;

          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * (index + 1) }}
              className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
            >
              <div className={`w-10 h-10 rounded-lg ${status.bg} flex items-center justify-center`}>
                <AgentIcon className={`w-5 h-5 ${status.color}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">
                    {agent.name}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${status.bg} ${status.color}`}>
                    <StatusIcon className="w-3 h-3" />
                    {status.label}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {agent.lastActivity}
                </p>
              </div>

              <div className="text-right">
                <span className="text-sm font-semibold text-foreground">
                  {agent.tasksCompleted}
                </span>
                <p className="text-[10px] text-muted-foreground">tasks</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-border">
        {[
          { label: "Total Tasks", value: "84" },
          { label: "Success Rate", value: "98%" },
          { label: "Avg. Time", value: "2.4s" },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            className="text-center"
          >
            <p className="text-lg font-semibold text-foreground">{stat.value}</p>
            <p className="text-[10px] text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default AgentStatus;
