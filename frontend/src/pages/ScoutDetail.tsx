import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import * as browserAgentApi from "@/services/browserAgentApi";
import * as scoutApi from "@/services/scoutApi";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  Pause,
  RefreshCw,
  Trash2
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const ScoutDetail = () => {
  const { scoutId } = useParams<{ scoutId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [scout, setScout] = useState<scoutApi.Scout | null>(null);
  const [updates, setUpdates] = useState<scoutApi.ScoutUpdate[]>([]);
  const [isLoadingScout, setIsLoadingScout] = useState(true);
  const [isLoadingUpdates, setIsLoadingUpdates] = useState(true);
  const [isBrowserAgentLoading, setIsBrowserAgentLoading] = useState(true);
  const [showSandbox, setShowSandbox] = useState(false);
  
  useEffect(() => {
    if (scoutId) {
      loadScout();
      loadUpdates();
    }
  }, [scoutId]);
  
  // Separate effect to trigger browser agent
  useEffect(() => {
    const triggerBrowser = async () => {
      if (!scoutId) return;
      
      setIsBrowserAgentLoading(true);
      setShowSandbox(false);
      
      try {
        console.log('Triggering browser agent for scout:', scoutId);
        const result = await browserAgentApi.triggerBrowserAgent(scoutId);
        console.log('Browser agent triggered successfully:', result);
        
        // Wait for the browser agent to complete (estimated time: 20 seconds)
        // This includes: closing Edge, opening Edge, navigating, and entering fullscreen
        setTimeout(() => {
          setIsBrowserAgentLoading(false);
          setShowSandbox(true);
        }, 20000); // 20 seconds delay
        
      } catch (error) {
        console.error('Failed to trigger browser agent:', error);
        // Show sandbox anyway after a shorter delay
        setTimeout(() => {
          setIsBrowserAgentLoading(false);
          setShowSandbox(true);
        }, 5000);
      }
    };
    
    triggerBrowser();
  }, [scoutId]);
  
  const loadScout = async () => {
    if (!scoutId) return;
    
    setIsLoadingScout(true);
    try {
      const data = await scoutApi.getScout(scoutId);
      setScout(data);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load scout",
        variant: "destructive"
      });
      navigate("/scout");
    } finally {
      setIsLoadingScout(false);
    }
  };
  
  const loadUpdates = async () => {
    if (!scoutId) return;
    
    setIsLoadingUpdates(true);
    try {
      const data = await scoutApi.getScoutUpdates(scoutId);
      setUpdates(data.updates);
    } catch (error) {
      // If 404, it means no updates yet - this is expected, don't show error
      if (error instanceof Error && error.message.includes('404')) {
        setUpdates([]);
      } else {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to load updates",
          variant: "destructive"
        });
      }
    } finally {
      setIsLoadingUpdates(false);
    }
  };
  
  const handleDelete = async () => {
    if (!scout || !scoutId) return;
    
    if (!confirm(`Are you sure you want to delete "${scout.display_name}"?`)) {
      return;
    }
    
    try {
      await scoutApi.deleteScout(scoutId);
      toast({
        title: "Scout Deleted",
        description: `"${scout.display_name}" has been removed`,
      });
      navigate("/scout");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete scout",
        variant: "destructive"
      });
    }
  };
  
  const handlePause = async () => {
    if (!scout || !scoutId) return;
    
    if (!confirm(`Are you sure you want to pause "${scout.display_name}"?`)) {
      return;
    }
    
    try {
      await scoutApi.pauseScout(scoutId);
      toast({
        title: "Scout Paused",
        description: `"${scout.display_name}" has been paused`,
      });
      // Reload scout to show updated status
      await loadScout();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to pause scout",
        variant: "destructive"
      });
    }
  };
  
  const handleMarkAsDone = async () => {
    if (!scout || !scoutId) return;
    
    if (!confirm(`Are you sure you want to mark "${scout.display_name}" as done?`)) {
      return;
    }
    
    try {
      await scoutApi.markScoutAsDone(scoutId);
      toast({
        title: "Scout Marked as Done",
        description: `"${scout.display_name}" has been marked as done`,
      });
      // Reload scout to show updated status
      await loadScout();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to mark scout as done",
        variant: "destructive"
      });
    }
  };
  
  const handleUpdateInterval = async (newInterval: number) => {
    if (!scoutId) return;
    
    try {
      await scoutApi.updateScout(scoutId, newInterval);
      toast({
        title: "Update Interval Changed",
        description: `Scout will now update every ${Math.floor(newInterval / 3600)} hours`,
      });
      // Reload scout to show updated settings
      await loadScout();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update interval",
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
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'paused': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'done': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  if (isLoadingScout) {
    return (
      <div className="min-h-screen bg-[#f8f9fa]">
        <Header />
        <main className="pt-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-[#8b6f47] animate-spin" />
            </div>
          </div>
        </main>
      </div>
    );
  }
  
  if (!scout) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Link to="/scout">
              <Button
                variant="ghost"
                className="gap-2 text-[#64748b] hover:text-[#1e293b] hover:bg-transparent -ml-2 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Scouts
              </Button>
            </Link>
          </motion.div>

          {/* Scout Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-[#e2e8f0] p-8 mb-6 shadow-sm"
          >
            {/* Top row: Status/Date and Buttons */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold border ${getStatusColor(scout.status)}`}>
                  {scout.status.charAt(0).toUpperCase() + scout.status.slice(1)}
                </span>
                <span className="text-sm text-[#94a3b8] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Created {formatDate(scout.created_at)}
                </span>
              </div>
              
              <div className="flex gap-2 flex-shrink-0">
                {scout.status === 'active' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePause}
                    className="gap-2 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 border-yellow-200"
                  >
                    <Pause className="w-4 h-4" />
                    Pause
                  </Button>
                )}
                {scout.status !== 'done' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleMarkAsDone}
                    className="gap-2 text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Done
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDelete}
                  className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            </div>
            
            {/* Centered Heading and Description */}
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-[#0f172a] mb-3">
                {scout.display_name}
              </h1>
              
              <p className="text-base text-[#64748b] leading-relaxed">
                {scout.query}
              </p>
            </div>
            
            {/* Update Frequency */}
            <div className="flex items-center gap-6 text-sm text-[#64748b] pb-6 border-b border-[#e2e8f0]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Update Frequency:</span>
                <Select
                  value={scout.output_interval.toString()}
                  onValueChange={(value) => handleUpdateInterval(parseInt(value))}
                  disabled={scout.status !== 'active'}
                >
                  <SelectTrigger className="w-[140px] h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3600">Every hour</SelectItem>
                    <SelectItem value="10800">Every 3 hours</SelectItem>
                    <SelectItem value="21600">Every 6 hours</SelectItem>
                    <SelectItem value="43200">Every 12 hours</SelectItem>
                    <SelectItem value="86400">Every 24 hours</SelectItem>
                    <SelectItem value="172800">Every 2 days</SelectItem>
                    <SelectItem value="604800">Every week</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {scout.next_output_timestamp && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>
                    Next update: {formatDate(scout.next_output_timestamp)}
                  </span>
                </div>
              )}
            </div>
            
            {/* Scout ID */}
            <div className="pt-6 border-t border-[#e2e8f0]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#94a3b8] mb-1">Scout ID</p>
                  <code className="text-sm text-[#64748b] font-mono bg-[#f8f9fa] px-3 py-1.5 rounded-lg">
                    {scout.id}
                  </code>
                </div>
                <a
                  href={`https://scouts.yutori.com/${scout.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[#8b6f47] hover:text-[#7a5f3a] font-medium transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  View on Yutori
                </a>
              </div>
            </div>
          </motion.div>

          {/* Updates Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0f172a]">Updates</h2>
                {updates.length > 0 && (
                  <p className="text-sm text-[#94a3b8] mt-1">
                    {updates.length} update{updates.length !== 1 ? 's' : ''} found
                  </p>
                )}
              </div>
              {updates.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadUpdates}
                  disabled={isLoadingUpdates}
                  className="gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingUpdates ? 'animate-spin' : ''}`} />
                  Refresh Updates
                </Button>
              )}
            </div>

            {isLoadingUpdates ? (
              <div className="flex items-center justify-center py-20 bg-white rounded-2xl border border-[#e2e8f0]">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 text-[#8b6f47] animate-spin mx-auto mb-3" />
                  <p className="text-sm text-[#94a3b8]">Loading updates...</p>
                </div>
              </div>
            ) : updates.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden">
                <div className="p-4 border-b border-[#e2e8f0] bg-gradient-to-r from-[#f8f9fa] to-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#d4c4b0] to-[#c4a57b] rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-[#0f172a]">
                          No updates yet
                        </h3>
                        <p className="text-xs text-[#64748b]">
                          Next check: {scout.next_output_timestamp ? formatDate(scout.next_output_timestamp) : 'Soon'}
                        </p>
                      </div>
                    </div>
                    <a
                      href={`https://scouts.yutori.com/${scout.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        <ExternalLink className="w-4 h-4" />
                        View on Yutori
                      </Button>
                    </a>
                  </div>
                </div>
                
                {/* Loading state for browser agent */}
                {isBrowserAgentLoading && !showSandbox && (
                  <div className="relative w-full bg-gradient-to-br from-[#f8f9fa] to-[#e2e8f0] flex items-center justify-center" style={{ height: '600px' }}>
                    <div className="text-center">
                      <Loader2 className="w-12 h-12 text-[#8b6f47] animate-spin mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-[#0f172a] mb-2">
                        Preparing Browser Agent
                      </h3>
                      <p className="text-sm text-[#64748b] mb-1">
                        Opening Edge browser...
                      </p>
                      <p className="text-xs text-[#94a3b8]">
                        This will take about 20 seconds
                      </p>
                    </div>
                  </div>
                )}
                
                {/* Sandbox iframe - shown after loading */}
                {showSandbox && (
                  <div className="relative w-full bg-white overflow-hidden rounded-lg" style={{ height: '600px' }}>
                    <iframe
                      src="https://m-windows-qown2ko4.sandbox.cua.ai/vnc.html?autoconnect=true&password=kJAtFCfkUGxvcew1&resize=scale&show_dot=true"
                      className="w-full h-full border-0"
                      title="CUA Sandbox"
                      allow="fullscreen"
                      style={{
                        overflow: 'hidden',
                        display: 'block'
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {updates.map((update, index) => (
                  <motion.article
                    key={update.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden hover:border-[#8b6f47] hover:shadow-lg transition-all duration-200"
                  >
                    {/* Update Header */}
                    <div className="px-6 py-4 bg-gradient-to-r from-[#f8f9fa] to-white border-b border-[#e2e8f0]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#8b6f47] rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 text-sm text-[#94a3b8]">
                              <Clock className="w-4 h-4" />
                              <time dateTime={new Date(update.timestamp * 1000).toISOString()}>
                                {formatTimestamp(update.timestamp)}
                              </time>
                            </div>
                            <p className="text-xs text-[#cbd5e1] mt-0.5">
                              Update #{updates.length - index}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Update Content */}
                    <div className="px-6 py-6">
                      <div className="prose prose-sm max-w-none">
                        <div 
                          className="text-[#0f172a] leading-relaxed"
                          dangerouslySetInnerHTML={{ 
                            __html: update.content
                              // Convert HTML tags to proper formatting
                              .replace(/<h3>/g, '<h3 class="text-lg font-semibold text-[#0f172a] mt-6 mb-3 first:mt-0">')
                              .replace(/<\/h3>/g, '</h3>')
                              .replace(/<p>/g, '<p class="mb-4 text-[#64748b]">')
                              .replace(/<\/p>/g, '</p>')
                              .replace(/<ul>/g, '<ul class="list-disc list-inside mb-4 space-y-2">')
                              .replace(/<\/ul>/g, '</ul>')
                              .replace(/<li>/g, '<li class="text-[#64748b] ml-4">')
                              .replace(/<\/li>/g, '</li>')
                              .replace(/<strong>/g, '<strong class="font-semibold text-[#0f172a]">')
                              .replace(/<\/strong>/g, '</strong>')
                              .replace(/<em>/g, '<em class="italic">')
                              .replace(/<\/em>/g, '</em>')
                              .replace(/<a /g, '<a class="text-[#8b6f47] hover:text-[#7a5f3a] underline" target="_blank" rel="noopener noreferrer" ')
                              .replace(/\n\n/g, '</p><p class="mb-4 text-[#64748b]">')
                          }}
                        />
                      </div>
                    </div>
                    
                    {/* Citations Footer */}
                    {update.citations && update.citations.length > 0 && (
                      <div className="px-6 py-4 bg-[#f8f9fa] border-t border-[#e2e8f0]">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-[#e2e8f0]">
                              <ExternalLink className="w-4 h-4 text-[#8b6f47]" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#64748b] mb-2 uppercase tracking-wide">
                              Sources ({update.citations.length})
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {update.citations.map((citation, idx) => (
                                <a
                                  key={citation.id}
                                  href={citation.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#8b6f47] bg-white hover:bg-[#f5f1ed] border border-[#e2e8f0] hover:border-[#8b6f47] rounded-lg transition-all duration-200"
                                  title={citation.url}
                                >
                                  <span className="w-5 h-5 bg-[#f5f1ed] group-hover:bg-[#8b6f47] rounded flex items-center justify-center text-xs font-bold text-[#8b6f47] group-hover:text-white transition-colors">
                                    {idx + 1}
                                  </span>
                                  <span className="truncate max-w-[200px]">
                                    {new URL(citation.url).hostname.replace('www.', '')}
                                  </span>
                                  <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.article>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default ScoutDetail;
