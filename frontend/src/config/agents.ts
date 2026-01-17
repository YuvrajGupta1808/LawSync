/**
 * Agent Configuration
 * 
 * This file contains all agent-related configuration including
 * modes, features, and display settings. Update this file to
 * modify agent behavior and presentation.
 */

export interface AgentMode {
    id: string;
    name: string;
    title: string;
    subtitle: string;
    description: string;
    placeholder: string;
    icon: string;
    features: string[];
    gradient: string;
    route: string;
}

export const agentModes: Record<string, AgentMode> = {
    scout: {
        id: "scout",
        name: "Scout Agent",
        title: "Scout Mode",
        subtitle: "Intelligent Discovery",
        description: "Intelligent discovery agent that enhances your prompts and scouts the web for relevant legal information. Perfect for exploratory research and finding new sources.",
        placeholder: "Describe what you're looking for... I'll enhance your prompt and find relevant sources.",
        icon: "🔍",
        features: [
            "AI Prompt Enhancement",
            "Smart Website Selection",
            "10 Curated Results",
            "Source Quality Ranking"
        ],
        gradient: "from-bronze to-bronze-light",
        route: "/scout"
    },
    browsing: {
        id: "browsing",
        name: "Deep Research",
        title: "Browsing Mode",
        subtitle: "Precision Research",
        description: "Conversational AI agent for interactive legal research. Ask questions, get detailed answers, and dive deep into specific topics with context-aware responses.",
        placeholder: "Enter your research query... I'll help you target specific information.",
        icon: "🌐",
        features: [
            "Natural Conversations",
            "Context Memory",
            "Detailed Analysis",
            "Interactive Q&A"
        ],
        gradient: "from-gold to-gold-light",
        route: "/chat"
    },
    "multi-agent": {
        id: "multi-agent",
        name: "Multi-Agent",
        title: "Multi-Agent Mode",
        subtitle: "Collaborative Intelligence",
        description: "Orchestrate Scout and Browsing agents together. Leverage conversation history for comprehensive legal analysis.",
        placeholder: "What legal analysis do you need? I'll coordinate multiple agents for comprehensive results.",
        icon: "🤖",
        features: [
            "Scout + Browsing",
            "Conversation Memory",
            "Agent Coordination",
            "Comprehensive Analysis"
        ],
        gradient: "from-accent to-bronze-light",
        route: "/multi-agent"
    }
};

export const getAgentMode = (modeId: string): AgentMode => {
    return agentModes[modeId] || agentModes.scout;
};

export const getAllAgentModes = (): AgentMode[] => {
    return Object.values(agentModes);
};
