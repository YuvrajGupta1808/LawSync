import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import ModeSelector from "@/components/features/ModeSelector";
import ChatInterface from "@/components/features/ChatInterface";
import AgentStatus from "@/components/features/AgentStatus";
import QuickActions from "@/components/features/QuickActions";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Index = () => {
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);

  const handleModeSelect = (modeId: string) => {
    setSelectedMode(modeId);
    // Small delay for better UX
    setTimeout(() => {
      setShowChat(true);
    }, 300);
  };

  const handleBack = () => {
    setShowChat(false);
    setTimeout(() => {
      setSelectedMode(null);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex pt-16 h-screen">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {!showChat ? (
              <motion.div
                key="selector"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="h-full overflow-y-auto custom-scrollbar"
              >
                <div className="max-w-7xl mx-auto px-6 py-12">
                  <ModeSelector
                    onModeSelect={handleModeSelect}
                    selectedMode={selectedMode}
                  />

                  {/* Additional Info Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-16 grid md:grid-cols-3 gap-6"
                  >
                    {[
                      {
                        title: "Enterprise Security",
                        description: "Bank-grade encryption for all your legal documents and conversations.",
                        icon: "🔒",
                      },
                      {
                        title: "Real-time Sync",
                        description: "All changes sync instantly across your team and devices.",
                        icon: "⚡",
                      },
                      {
                        title: "API Ready",
                        description: "Built on Yutori API for seamless integration with your workflow.",
                        icon: "🔗",
                      },
                    ].map((feature, index) => (
                      <motion.div
                        key={feature.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        className="text-center p-6"
                      >
                        <span className="text-3xl mb-4 block">{feature.icon}</span>
                        <h3 className="font-serif text-lg font-semibold text-foreground mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {feature.description}
                        </p>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="chat"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.3 }}
                className="h-full flex flex-col p-4"
              >
                {/* Back Button */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4"
                >
                  <Button
                    variant="ghost"
                    onClick={handleBack}
                    className="gap-2 text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to modes
                  </Button>
                </motion.div>

                {/* Chat Layout */}
                <div className="flex-1 grid lg:grid-cols-4 gap-4 min-h-0">
                  {/* Chat Interface - Takes 3 columns on large screens */}
                  <div className="lg:col-span-3 min-h-0">
                    <ChatInterface mode={selectedMode || "scout"} />
                  </div>

                  {/* Side Panel - Takes 1 column on large screens */}
                  <div className="hidden lg:flex flex-col gap-4 overflow-y-auto custom-scrollbar">
                    <AgentStatus />
                    <QuickActions />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Index;
