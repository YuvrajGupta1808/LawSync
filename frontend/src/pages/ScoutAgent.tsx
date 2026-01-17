import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import * as scoutApi from "@/services/scoutApi";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  FileText,
  Loader2,
  Pause,
  RefreshCw,
  Scale,
  Search,
  Trash2
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const ScoutAgent = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewSearch, setShowNewSearch] = useState(false);
  const [newSearchQuery, setNewSearchQuery] = useState("");
  
  // Enhanced prompts state
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedPrompts, setEnhancedPrompts] = useState<string[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [isCreatingScout, setIsCreatingScout] = useState(false);
  
  // Scouts list state
  const [scouts, setScouts] = useState<scoutApi.Scout[]>([]);
  const [isLoadingScouts, setIsLoadingScouts] = useState(true);
  const [selectedScout, setSelectedScout] = useState<string | null>(null);
  const [scoutUpdates, setScoutUpdates] = useState<scoutApi.ScoutUpdate[]>([]);
  const [isLoadingUpdates, setIsLoadingUpdates] = useState(false);
  const [scoutPreviews, setScoutPreviews] = useState<Record<string, string>>({});
  
  // Load scouts on mount
  useEffect(() => {
    loadScouts();
  }, []);
  
  // Load preview for each scout
  useEffect(() => {
    scouts.forEach(scout => {
      loadScoutPreview(scout.id);
    });
  }, [scouts]);
  
  const loadScoutPreview = async (scoutId: string) => {
    try {
      const data = await scoutApi.getScoutUpdates(scoutId, 1); // Get only the latest update
      if (data.updates.length > 0) {
        const latestUpdate = data.updates[0];
        // Strip HTML tags and get first 150 characters
        const textContent = latestUpdate.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        const preview = textContent.substring(0, 150) + (textContent.length > 150 ? '...' : '');
        setScoutPreviews(prev => ({ ...prev, [scoutId]: preview }));
      }
    } catch (error) {
      // Silently fail - no preview available
    }
  };
  
  const loadScouts = async () => {
    setIsLoadingScouts(true);
    try {
      const data = await scoutApi.listScouts();
      setScouts(data.scouts);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load scouts",
        variant: "destructive"
      });
    } finally {
      setIsLoadingScouts(false);
    }
  };
  
  const loadScoutUpdates = async (scoutId: string) => {
    setIsLoadingUpdates(true);
    setSelectedScout(scoutId);
    try {
      const data = await scoutApi.getScoutUpdates(scoutId);
      setScoutUpdates(data.updates);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load updates",
        variant: "destructive"
      });
    } finally {
      setIsLoadingUpdates(false);
    }
  };

  const handleEnhancePrompt = async () => {
    if (!newSearchQuery.trim()) {
      toast({
        title: "Error",
        description: "Please enter a search query",
        variant: "destructive"
      });
      return;
    }

    setIsEnhancing(true);
    try {
      const prompts = await scoutApi.enhancePrompt(newSearchQuery);
      setEnhancedPrompts(prompts);
      toast({
        title: "Success",
        description: `Generated ${prompts.length} enhanced prompts`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to enhance prompt",
        variant: "destructive"
      });
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleCreateScout = async (prompt: string) => {
    setIsCreatingScout(true);
    setSelectedPrompt(prompt);
    
    try {
      const result = await scoutApi.createScout(prompt);
      toast({
        title: "Scout Created!",
        description: `Scout "${result.display_name}" is now monitoring`,
      });
      
      // Reset state
      setShowNewSearch(false);
      setNewSearchQuery("");
      setEnhancedPrompts([]);
      setSelectedPrompt(null);
      
      // Reload scouts list
      await loadScouts();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create scout",
        variant: "destructive"
      });
    } finally {
      setIsCreatingScout(false);
    }
  };
  
  const handleDeleteScout = async (scoutId: string, displayName: string) => {
    if (!confirm(`Are you sure you want to delete "${displayName}"?`)) {
      return;
    }
    
    try {
      await scoutApi.deleteScout(scoutId);
      toast({
        title: "Scout Deleted",
        description: `"${displayName}" has been removed`,
      });
      await loadScouts();
      if (selectedScout === scoutId) {
        setSelectedScout(null);
        setScoutUpdates([]);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete scout",
        variant: "destructive"
      });
    }
  };
  
  const handlePauseScout = async (scoutId: string, displayName: string) => {
    if (!confirm(`Are you sure you want to pause "${displayName}"?`)) {
      return;
    }
    
    try {
      await scoutApi.pauseScout(scoutId);
      toast({
        title: "Scout Paused",
        description: `"${displayName}" has been paused`,
      });
      await loadScouts();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to pause scout",
        variant: "destructive"
      });
    }
  };
  
  const handleMarkAsDone = async (scoutId: string, displayName: string) => {
    if (!confirm(`Are you sure you want to mark "${displayName}" as done?`)) {
      return;
    }
    
    try {
      await scoutApi.markScoutAsDone(scoutId);
      toast({
        title: "Scout Marked as Done",
        description: `"${displayName}" has been marked as done`,
      });
      await loadScouts();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to mark scout as done",
        variant: "destructive"
      });
    }
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };
  
  const extractTopics = (query: string): string[] => {
    // Extract key topics from the query
    const topics: string[] = [];
    
    // Common patterns to extract
    const patterns = [
      // Location patterns
      /(?:in|at|near|around)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*(?:\s+(?:County|State|University|City))?)/g,
      // Company/Organization names (capitalized words)
      /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/g,
    ];
    
    patterns.forEach(pattern => {
      const matches = query.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].length > 2) {
          topics.push(match[1]);
        }
      }
    });
    
    // Remove duplicates and common words
    const commonWords = ['Tell', 'Give', 'Monitor', 'Track', 'Find', 'Show', 'Get', 'About', 'The', 'All', 'Latest', 'News', 'Updates'];
    const uniqueTopics = [...new Set(topics)]
      .filter(topic => !commonWords.includes(topic))
      .slice(0, 3); // Max 3 topics
    
    return uniqueTopics;
  };
  
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'done': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const filteredScouts = searchQuery
    ? scouts.filter(s => 
        s.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.query.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : scouts;

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <Header />
      
      {/* New Search Modal */}
      {showNewSearch && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#1e293b]/80 backdrop-blur-sm z-50 flex flex-col overflow-y-auto"
          onClick={() => {
            if (enhancedPrompts.length === 0) {
              setShowNewSearch(false);
            }
          }}
        >
          <div className="w-full max-w-5xl mx-auto px-4 pt-32 pb-20" onClick={(e) => e.stopPropagation()}>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {/* Search Input */}
              <div className="relative mb-6">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-[#94a3b8]" />
                <Input
                  type="text"
                  placeholder="What would you like to monitor? (e.g., Tesla news, AI developments)"
                  value={newSearchQuery}
                  onChange={(e) => setNewSearchQuery(e.target.value)}
                  autoFocus
                  disabled={isEnhancing || enhancedPrompts.length > 0}
                  className="w-full pl-16 pr-6 h-16 bg-[#2d3748]/60 border-[3px] border-[#8b6f47] rounded-2xl text-lg text-white placeholder:text-[#94a3b8] focus:border-[#8b6f47] focus:ring-4 focus:ring-[#8b6f47]/30 focus:bg-[#2d3748]/80 shadow-xl disabled:opacity-50"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isEnhancing && enhancedPrompts.length === 0) {
                      handleEnhancePrompt();
                    }
                    if (e.key === 'Escape') {
                      setShowNewSearch(false);
                      setEnhancedPrompts([]);
                    }
                  }}
                />
              </div>
              {/* Action Buttons */}
              {enhancedPrompts.length === 0 && (
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={handleEnhancePrompt}
                    disabled={isEnhancing || !newSearchQuery.trim()}
                    className="bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-xl px-8 h-12 font-medium shadow-lg"
                  >
                    {isEnhancing ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Generating Options...
                      </>
                    ) : (
                      <>
                        <FileText className="w-5 h-5 mr-2" />
                        Generate Enhanced Prompts
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => {
                      setShowNewSearch(false);
                      setNewSearchQuery("");
                    }}
                    variant="outline"
                    className="border-[#8b6f47] text-[#cbd5e1] hover:bg-[#2d3748] rounded-xl px-8 h-12 font-medium"
                  >
                    Cancel
                  </Button>
                </div>
              )}

              {/* Enhanced Prompts */}
              <AnimatePresence>
                {enhancedPrompts.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 space-y-4"
                  >
                    <h3 className="text-2xl font-bold text-white mb-6 text-center">
                      Select a monitoring prompt:
                    </h3>
                    
                    {enhancedPrompts.map((prompt, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`bg-[#2d3748]/80 border-2 rounded-xl p-6 cursor-pointer transition-all ${
                          selectedPrompt === prompt
                            ? "border-[#8b6f47] bg-[#2d3748]"
                            : "border-[#475569] hover:border-[#8b6f47]/50"
                        }`}
                        onClick={() => !isCreatingScout && handleCreateScout(prompt)}
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#8b6f47] flex items-center justify-center text-white font-bold">
                            {index + 1}
                          </div>
                          <p className="flex-1 text-[#e2e8f0] leading-relaxed">{prompt}</p>
                          {isCreatingScout && selectedPrompt === prompt ? (
                            <Loader2 className="w-5 h-5 text-[#8b6f47] animate-spin flex-shrink-0" />
                          ) : (
                            <FileText className="w-5 h-5 text-[#8b6f47] flex-shrink-0" />
                          )}
                        </div>
                      </motion.div>
                    ))}

                    <div className="flex justify-center mt-6">
                      <Button
                        onClick={() => {
                          setEnhancedPrompts([]);
                          setNewSearchQuery("");
                        }}
                        variant="outline"
                        disabled={isCreatingScout}
                        className="border-[#8b6f47] text-[#cbd5e1] hover:bg-[#2d3748] rounded-xl px-8 h-12 font-medium"
                      >
                        Start Over
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Help Text */}
              {enhancedPrompts.length === 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-center text-sm text-[#cbd5e1] mt-6"
                >
                  Press <kbd className="px-2 py-1 bg-[#2d3748] rounded text-white border border-[#8b6f47]/50">Enter</kbd> to generate or <kbd className="px-2 py-1 bg-[#2d3748] rounded text-white border border-[#8b6f47]/50">Esc</kbd> to cancel
                </motion.p>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
      
      <main className="pt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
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
            className="mb-10"
          >
            <div className="flex items-start justify-between mb-8">
              <div>
                <h1 className="text-5xl font-bold text-[#0f172a] mb-3 tracking-tight">Scout</h1>
                <p className="text-lg text-[#64748b] font-normal">
                  Monitor information with AI-powered scouts.
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="gap-2 rounded-xl px-5 h-11 font-medium border-[#e2e8f0] text-[#64748b] hover:border-[#cbd5e1] hover:bg-white"
                  onClick={loadScouts}
                  disabled={isLoadingScouts}
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingScouts ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                  <Button
                  className="gap-2 bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-xl shadow-sm px-5 h-11 font-medium"
                  onClick={() => setShowNewSearch(true)}
                >
                  <FileText className="w-4 h-4" />
                  New Scout
                </Button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94a3b8]" />
              <Input
                type="text"
                placeholder="Search your scouts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-14 pr-5 h-14 bg-white border border-[#e2e8f0] rounded-xl text-base placeholder:text-[#94a3b8] focus:border-[#8b6f47] focus:ring-2 focus:ring-[#8b6f47]/20 shadow-sm"
              />
            </div>
          </motion.div>

          {/* Scouts List */}
          {isLoadingScouts ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-[#8b6f47] animate-spin" />
            </div>
          ) : filteredScouts.length === 0 ? (
            <div className="text-center py-20">
              <Scale className="w-16 h-16 text-[#cbd5e1] mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-[#64748b] mb-2">
                {searchQuery ? "No scouts found" : "No scouts yet"}
              </h3>
              <p className="text-[#94a3b8] mb-6">
                {searchQuery ? "Try a different search term" : "Create your first scout to start monitoring"}
              </p>
              {!searchQuery && (
              <Button
                  className="gap-2 bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-xl px-6"
                  onClick={() => setShowNewSearch(true)}
                >
                  <FileText className="w-4 h-4" />
                  Create Scout
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredScouts.map((scout, index) => (
                <motion.div
                  key={scout.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white border border-[#e2e8f0] rounded-xl hover:border-[#8b6f47] hover:shadow-md transition-all duration-200 overflow-hidden"
                >
                  {/* Clickable Card Area */}
                  <Link to={`/scout/${scout.id}`} className="block p-6 pb-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Status Badge and Topics */}
                        <div className="flex items-center justify-between gap-3 mb-3">
                          <div className="flex items-center gap-3">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${getStatusColor(scout.status)}`}>
                              {scout.status.charAt(0).toUpperCase() + scout.status.slice(1)}
                            </span>
                            <span className="text-xs text-[#94a3b8]">
                              Created {formatDate(scout.created_at)}
                            </span>
                          </div>
                          
                          {/* Topics as Badges - Right Aligned */}
                          {(() => {
                            const topics = extractTopics(scout.query);
                            if (topics.length > 0) {
                              return (
                                <div className="flex flex-wrap gap-2 justify-end">
                                  {topics.slice(0, 2).map((topic, idx) => (
                                    <span
                                      key={idx}
                                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#fef3c7] text-[#92400e] border border-[#fde68a]"
                                    >
                                      {topic}
                                    </span>
                                  ))}
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>

                        {/* Scout Name */}
                        <h3 className="text-lg font-semibold text-[#0f172a] mb-2 leading-tight">
                          {scout.display_name}
                        </h3>

                        {/* Latest Update Preview */}
                        {scoutPreviews[scout.id] ? (
                          <p className="text-sm text-[#64748b] leading-relaxed line-clamp-2">
                            {scoutPreviews[scout.id]}
                          </p>
                        ) : (
                          <p className="text-sm text-[#94a3b8] italic">
                            No updates yet
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>

                  {/* Actions - Outside clickable area */}
                  <div className="flex items-center gap-2 px-6 pb-6 pt-2 border-t border-[#f1f5f9]">
                    <a
                      href={`https://scouts.yutori.com/${scout.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2 text-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View on Yutori
                      </Button>
                    </a>
                    {scout.status === 'active' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-2 text-xs text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
                        onClick={(e) => {
                          e.preventDefault();
                          handlePauseScout(scout.id, scout.display_name);
                        }}
                      >
                        <Pause className="w-3.5 h-3.5" />
                        Pause
                      </Button>
                    )}
                    {scout.status !== 'done' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-2 text-xs text-green-600 hover:text-green-700 hover:bg-green-50"
                        onClick={(e) => {
                          e.preventDefault();
                          handleMarkAsDone(scout.id, scout.display_name);
                        }}
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Done
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="gap-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDeleteScout(scout.id, scout.display_name);
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ScoutAgent;
