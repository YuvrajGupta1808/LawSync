import { motion } from "framer-motion";
import { 
  Search, 
  Globe, 
  Users, 
  Sparkles, 
  ArrowRight,
  Zap,
  Target,
  Bot
} from "lucide-react";

interface Mode {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  accentIcon: React.ElementType;
  features: string[];
  gradient: string;
  delay: number;
}

const modes: Mode[] = [
  {
    id: "scout",
    title: "Scout",
    subtitle: "Intelligent Discovery",
    description: "AI-powered prompt enhancement with smart website selection. Get 10 scouting results optimized for legal research.",
    icon: Search,
    accentIcon: Sparkles,
    features: ["Prompt Enhancer", "Website Selection", "10 Scout Results"],
    gradient: "from-bronze to-bronze-light",
    delay: 0.1,
  },
  {
    id: "browsing",
    title: "Browsing",
    subtitle: "Precision Research",
    description: "Enhanced prompts with specific targeting. Choose your focus areas and get precise, filtered results.",
    icon: Globe,
    accentIcon: Target,
    features: ["Prompt Enhancer", "Specific Targeting", "Filtered Results"],
    gradient: "from-gold to-gold-light",
    delay: 0.2,
  },
  {
    id: "multi-agent",
    title: "Multi-Agent",
    subtitle: "Collaborative Intelligence",
    description: "Orchestrate Scout and Browsing agents together. Leverage conversation history for comprehensive legal analysis.",
    icon: Users,
    accentIcon: Bot,
    features: ["Scout + Browsing", "Conversation Memory", "Agent Coordination"],
    gradient: "from-accent to-bronze-light",
    delay: 0.3,
  },
];

interface ModeSelectorProps {
  onModeSelect: (modeId: string) => void;
  selectedMode: string | null;
}

const ModeSelector = ({ onModeSelect, selectedMode }: ModeSelectorProps) => {
  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-border mb-6"
        >
          <Zap className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium text-muted-foreground">
            Powered by Yutori API
          </span>
        </motion.div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-foreground mb-4">
          What would you like to <span className="text-primary">do?</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Choose your AI-powered legal research mode. Each mode is optimized for different workflows and research needs.
        </p>
      </motion.div>

      {/* Mode Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {modes.map((mode) => (
          <ModeCard
            key={mode.id}
            mode={mode}
            isSelected={selectedMode === mode.id}
            onSelect={() => onModeSelect(mode.id)}
          />
        ))}
      </div>
    </div>
  );
};

interface ModeCardProps {
  mode: Mode;
  isSelected: boolean;
  onSelect: () => void;
}

const ModeCard = ({ mode, isSelected, onSelect }: ModeCardProps) => {
  const Icon = mode.icon;
  const AccentIcon = mode.accentIcon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: mode.delay }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      onClick={onSelect}
      className={`feature-card group cursor-pointer border-2 transition-all duration-300 ${
        isSelected
          ? "border-primary shadow-bronze"
          : "border-transparent hover:border-border"
      }`}
    >
      {/* Gradient Overlay */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-2xl bg-gradient-to-br ${mode.gradient}`}
      />

      {/* Icon */}
      <div className="relative mb-6">
        <motion.div
          whileHover={{ rotate: 5 }}
          className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${mode.gradient} flex items-center justify-center shadow-md`}
        >
          <Icon className="w-8 h-8 text-primary-foreground" />
        </motion.div>
        <motion.div
          animate={{ 
            y: [0, -5, 0],
            rotate: [0, 10, 0]
          }}
          transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
          className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-card border-2 border-border flex items-center justify-center shadow-sm"
        >
          <AccentIcon className="w-4 h-4 text-accent" />
        </motion.div>
      </div>

      {/* Content */}
      <div className="relative">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {mode.subtitle}
        </span>
        <h3 className="font-serif text-2xl font-semibold text-foreground mt-1 mb-3">
          {mode.title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-5">
          {mode.description}
        </p>

        {/* Features */}
        <div className="space-y-2 mb-6">
          {mode.features.map((feature, index) => (
            <motion.div
              key={feature}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: mode.delay + 0.1 * (index + 1) }}
              className="flex items-center gap-2"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span className="text-sm text-foreground">{feature}</span>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.button
          whileHover={{ x: 5 }}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary group-hover:text-primary"
        >
          <span>Start {mode.title}</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </motion.button>
      </div>

      {/* Selected Indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-4 right-4 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
        >
          <svg className="w-4 h-4 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ModeSelector;
