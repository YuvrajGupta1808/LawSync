import { motion } from "framer-motion";
import { 
  FileText, 
  Scale, 
  Shield, 
  Briefcase,
  ArrowRight,
  Bookmark
} from "lucide-react";

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  category: string;
}

const quickActions: QuickAction[] = [
  {
    id: "contract",
    title: "Contract Analysis",
    description: "Review and analyze legal contracts",
    icon: FileText,
    category: "Document",
  },
  {
    id: "compliance",
    title: "Compliance Check",
    description: "Verify regulatory compliance",
    icon: Shield,
    category: "Regulatory",
  },
  {
    id: "case-law",
    title: "Case Law Research",
    description: "Search relevant legal precedents",
    icon: Scale,
    category: "Research",
  },
  {
    id: "corporate",
    title: "Corporate Law",
    description: "Business legal consultation",
    icon: Briefcase,
    category: "Business",
  },
];

const QuickActions = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-card rounded-2xl border border-border p-5"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold text-foreground">
              Quick Actions
            </h3>
            <p className="text-xs text-muted-foreground">Common workflows</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {quickActions.map((action, index) => {
          const Icon = action.icon;

          return (
            <motion.button
              key={action.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * (index + 1) }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group p-4 rounded-xl bg-secondary/50 hover:bg-secondary border border-transparent hover:border-border transition-all text-left"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <span className="text-[10px] font-medium text-muted-foreground bg-card px-2 py-1 rounded-full">
                  {action.category}
                </span>
              </div>
              
              <h4 className="text-sm font-medium text-foreground mb-1">
                {action.title}
              </h4>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {action.description}
              </p>

              <div className="flex items-center gap-1 mt-3 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                <span>Start</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
};

export default QuickActions;
