import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { sqlApi } from "@/services/sqlApi";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Database,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Table,
  User,
} from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import remarkGfm from "remark-gfm";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  tableData?: TableData;
  imageUrl?: string;
  error?: boolean;
}

interface TableData {
  columns: string[];
  rows: Record<string, string | number>[];
}

interface DatabaseInfo {
  id: string;
  name: string;
  path: string;
  size?: string;
  tables?: string[];
}

const SqlIntelligence = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDbViewerOpen, setIsDbViewerOpen] = useState(false);
  const [dbPreviewData, setDbPreviewData] = useState<TableData | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // California Housing Database Info
  const database: DatabaseInfo = {
    id: "california_housing",
    name: "California Housing Dataset",
    path: "/California Housing Dataset.db",
    size: "~2.5 MB",
    tables: ["housing_data", "metadata"],
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentQuery = inputMessage;
    setInputMessage("");
    setIsLoading(true);

    try {
      // Call the SQL API
      const response = await sqlApi.chat(currentQuery);

      console.log("Full API response:", response);
      console.log("Image URL:", response.image_url);

      // Handle relative image URLs by prepending the base URL
      let imageUrl = response.image_url;
      if (imageUrl && imageUrl !== "null" && imageUrl.startsWith("/")) {
        const baseUrl = import.meta.env.DEV 
          ? "https://combine-div-lets-ranges.trycloudflare.com"
          : "https://combine-div-lets-ranges.trycloudflare.com";
        imageUrl = `${baseUrl}${imageUrl}`;
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.response,
        timestamp: new Date(),
        imageUrl: imageUrl && imageUrl !== "null" ? imageUrl : undefined,
      };

      console.log("Message with image URL:", aiMessage);

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error querying SQL API:", error);
      
      let errorContent = "Sorry, I encountered an error while processing your query. Please try again.";
      
      if (error instanceof TypeError && error.message.includes("fetch")) {
        errorContent = "Unable to connect to the SQL service. Please check your internet connection or try again later.";
      } else if (error instanceof Error) {
        errorContent = `Error: ${error.message}`;
      }
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: errorContent,
        timestamp: new Date(),
        error: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const handleViewDatabase = async () => {
    setIsDbViewerOpen(true);
    setIsLoadingPreview(true);
    
    // Simulate loading database preview (replace with actual SQLite query)
    setTimeout(() => {
      // Mock data for California Housing Dataset
      setDbPreviewData({
        columns: [
          "longitude",
          "latitude",
          "housing_median_age",
          "total_rooms",
          "total_bedrooms",
          "population",
          "households",
          "median_income",
          "median_house_value",
        ],
        rows: [
          {
            longitude: -122.23,
            latitude: 37.88,
            housing_median_age: 41,
            total_rooms: 880,
            total_bedrooms: 129,
            population: 322,
            households: 126,
            median_income: 8.3252,
            median_house_value: 452600,
          },
          {
            longitude: -122.22,
            latitude: 37.86,
            housing_median_age: 21,
            total_rooms: 7099,
            total_bedrooms: 1106,
            population: 2401,
            households: 1138,
            median_income: 8.3014,
            median_house_value: 358500,
          },
          {
            longitude: -122.24,
            latitude: 37.85,
            housing_median_age: 52,
            total_rooms: 1467,
            total_bedrooms: 190,
            population: 496,
            households: 177,
            median_income: 7.2574,
            median_house_value: 352100,
          },
          {
            longitude: -122.25,
            latitude: 37.85,
            housing_median_age: 52,
            total_rooms: 1274,
            total_bedrooms: 235,
            population: 558,
            households: 219,
            median_income: 5.6431,
            median_house_value: 341300,
          },
          {
            longitude: -122.25,
            latitude: 37.85,
            housing_median_age: 52,
            total_rooms: 1627,
            total_bedrooms: 280,
            population: 565,
            households: 259,
            median_income: 3.8462,
            median_house_value: 342200,
          },
        ],
      });
      setIsLoadingPreview(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <Header />

      <main className="pt-16 flex-1 flex flex-col">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col flex-1 w-full">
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
            className="mb-6"
          >
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-5xl font-bold text-[#0f172a] mb-3 tracking-tight">
                  SQL Intelligence
                </h1>
                <p className="text-lg text-[#64748b] font-normal">
                  Query your databases with natural language powered by AI.
                </p>
              </div>

              {/* View Database Button */}
              <Button
                onClick={handleViewDatabase}
                className="gap-2 bg-[#8b6f47] hover:bg-[#7a5f3a] text-white shadow-sm h-11 px-6"
              >
                <Database className="w-5 h-5" />
                View Database
              </Button>
            </div>
          </motion.div>

          {/* Chat Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 bg-white border border-[#e2e8f0] rounded-xl shadow-sm flex flex-col overflow-hidden"
          >
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-20">
                  <div className="w-20 h-20 rounded-2xl bg-[#8b6f47]/10 flex items-center justify-center mb-6">
                    <Database className="w-10 h-10 text-[#8b6f47]" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#0f172a] mb-3">
                    Query Your Database
                  </h3>
                  <p className="text-[#64748b] max-w-md leading-relaxed mb-6">
                    Ask questions in plain English and get SQL results instantly from the California Housing Dataset.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {[
                      "Show average house prices by location",
                      "What's the median income distribution?",
                      "Show housing age statistics",
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => setInputMessage(suggestion)}
                        className="px-4 py-2 text-sm bg-[#f1f5f9] text-[#64748b] rounded-lg hover:bg-[#e2e8f0] transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((message, index) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`flex gap-4 ${
                        message.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      {message.role === "assistant" && (
                        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#8b6f47] flex items-center justify-center">
                          <Sparkles className="w-5 h-5 text-white" />
                        </div>
                      )}

                      <div
                        className={`flex flex-col max-w-[80%] ${
                          message.role === "user" ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-5 py-3 ${
                            message.role === "user"
                              ? "bg-[#8b6f47] text-white"
                              : message.error
                              ? "bg-[#fef2f2] text-[#991b1b] border border-[#fecaca]"
                              : "bg-[#f8f9fa] text-[#0f172a] border border-[#e2e8f0]"
                          }`}
                        >
                          {message.error && (
                            <div className="flex items-center gap-2 mb-2">
                              <AlertCircle className="w-4 h-4" />
                              <span className="text-xs font-semibold">Error</span>
                            </div>
                          )}
                          <div className="text-sm leading-relaxed prose prose-sm max-w-none">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{
                                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                                ul: ({ children }) => <ul className="list-disc pl-4 mb-2">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal pl-4 mb-2">{children}</ol>,
                                li: ({ children }) => <li className="mb-1">{children}</li>,
                                code: ({ children }) => (
                                  <code className="bg-black/5 px-1 py-0.5 rounded text-xs font-mono">
                                    {children}
                                  </code>
                                ),
                                img: () => null, // Hide inline markdown images (emojis show as broken images)
                              }}
                            >
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        </div>

                        {/* Image Display */}
                        {message.imageUrl && message.imageUrl !== "null" && (
                          <div className="mt-3 w-full max-w-2xl">
                            <div className="rounded-lg overflow-hidden border border-[#e2e8f0] bg-white shadow-sm">
                              <img
                                src={message.imageUrl}
                                alt="Query visualization"
                                className="w-full h-auto"
                                onError={(e) => {
                                  console.error("Image failed to load:", message.imageUrl);
                                  const target = e.target as HTMLImageElement;
                                  const parent = target.parentElement;
                                  if (parent) {
                                    parent.innerHTML = `
                                      <div class="p-4 text-center text-sm text-[#64748b]">
                                        <p>Unable to load visualization</p>
                                      </div>
                                    `;
                                  }
                                }}
                                onLoad={() => {
                                  console.log("Image loaded successfully:", message.imageUrl);
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Table Display */}
                        {message.tableData && (
                          <div className="mt-3 w-full overflow-x-auto">
                            <div className="inline-flex items-center gap-2 text-xs text-[#64748b] mb-2">
                              <Table className="w-4 h-4" />
                              Query Results
                            </div>
                            <table className="w-full border border-[#e2e8f0] rounded-lg overflow-hidden text-sm">
                              <thead className="bg-[#f1f5f9]">
                                <tr>
                                  {message.tableData.columns.map((col) => (
                                    <th
                                      key={col}
                                      className="px-4 py-2 text-left font-medium text-[#475569] border-b border-[#e2e8f0]"
                                    >
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {message.tableData.rows.map((row, rowIndex) => (
                                  <tr
                                    key={rowIndex}
                                    className="hover:bg-[#f8f9fa] transition-colors"
                                  >
                                    {message.tableData!.columns.map((col) => (
                                      <td
                                        key={col}
                                        className="px-4 py-2 text-[#334155] border-b border-[#e2e8f0]"
                                      >
                                        {row[col]}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        <span className="text-xs text-[#94a3b8] mt-1.5 px-2">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>

                      {message.role === "user" && (
                        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#e2e8f0] flex items-center justify-center">
                          <User className="w-5 h-5 text-[#64748b]" />
                        </div>
                      )}
                    </motion.div>
                  ))}

                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-4 justify-start"
                    >
                      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#8b6f47] flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex flex-col">
                        <div className="rounded-2xl px-5 py-3 bg-[#f8f9fa] border border-[#e2e8f0]">
                          <div className="flex gap-2">
                            <div
                              className="w-2 h-2 rounded-full bg-[#8b6f47] animate-bounce"
                              style={{ animationDelay: "0ms" }}
                            ></div>
                            <div
                              className="w-2 h-2 rounded-full bg-[#8b6f47] animate-bounce"
                              style={{ animationDelay: "150ms" }}
                            ></div>
                            <div
                              className="w-2 h-2 rounded-full bg-[#8b6f47] animate-bounce"
                              style={{ animationDelay: "300ms" }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t border-[#e2e8f0] p-4 bg-[#f8f9fa]">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94a3b8]" />
                  <Input
                    type="text"
                    placeholder="Ask a question about your data..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    disabled={isLoading}
                    className="w-full pl-12 pr-4 h-12 bg-white border border-[#e2e8f0] rounded-xl text-base placeholder:text-[#94a3b8] focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 disabled:opacity-50"
                  />
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="gap-2 bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-xl px-6 h-12 font-medium disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Query
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-[#94a3b8] mt-2 text-center">
                Press{" "}
                <kbd className="px-2 py-0.5 bg-white rounded text-[#64748b] border border-[#e2e8f0]">
                  Enter
                </kbd>{" "}
                to send
              </p>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Database Viewer Dialog */}
      <Dialog open={isDbViewerOpen} onOpenChange={setIsDbViewerOpen}>
        <DialogContent className="max-w-6xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle className="text-2xl font-bold text-[#0f172a] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#8b6f47]/10 flex items-center justify-center">
                    <Database className="w-5 h-5 text-[#8b6f47]" />
                  </div>
                  {database.name}
                </DialogTitle>
                <DialogDescription className="mt-2 text-[#64748b]">
                  Preview of database structure and sample data
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-hidden flex flex-col gap-4 mt-4">
            {/* Database Info */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-[#f8f9fa] rounded-lg p-4 border border-[#e2e8f0]">
                <div className="text-xs text-[#64748b] font-medium mb-1">
                  Database Path
                </div>
                <div className="text-sm text-[#0f172a] font-mono">
                  {database.path}
                </div>
              </div>
              <div className="bg-[#f8f9fa] rounded-lg p-4 border border-[#e2e8f0]">
                <div className="text-xs text-[#64748b] font-medium mb-1">
                  File Size
                </div>
                <div className="text-sm text-[#0f172a] font-semibold">
                  {database.size}
                </div>
              </div>
              <div className="bg-[#f8f9fa] rounded-lg p-4 border border-[#e2e8f0]">
                <div className="text-xs text-[#64748b] font-medium mb-1">
                  Tables
                </div>
                <div className="text-sm text-[#0f172a] font-semibold">
                  {database.tables?.length || 0} table(s)
                </div>
              </div>
            </div>

            {/* Tables List */}
            {database.tables && (
              <div className="bg-[#f8f9fa] rounded-lg p-4 border border-[#e2e8f0]">
                <div className="text-sm font-semibold text-[#0f172a] mb-2 flex items-center gap-2">
                  <Table className="w-4 h-4 text-[#8b6f47]" />
                  Available Tables
                </div>
                <div className="flex flex-wrap gap-2">
                  {database.tables.map((table) => (
                    <span
                      key={table}
                      className="px-3 py-1.5 bg-white rounded-md text-xs font-mono text-[#334155] border border-[#e2e8f0]"
                    >
                      {table}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Data Preview */}
            <div className="flex-1 overflow-hidden flex flex-col">
              <div className="text-sm font-semibold text-[#0f172a] mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#8b6f47]" />
                Sample Data Preview (First 5 rows)
              </div>

              {isLoadingPreview ? (
                <div className="flex-1 flex items-center justify-center bg-[#f8f9fa] rounded-lg border border-[#e2e8f0]">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 text-[#8b6f47] animate-spin mx-auto mb-3" />
                    <p className="text-sm text-[#64748b]">Loading database preview...</p>
                  </div>
                </div>
              ) : dbPreviewData ? (
                <div className="flex-1 overflow-auto bg-white rounded-lg border border-[#e2e8f0]">
                  <table className="w-full text-sm">
                    <thead className="bg-[#f1f5f9] sticky top-0">
                      <tr>
                        {dbPreviewData.columns.map((col) => (
                          <th
                            key={col}
                            className="px-4 py-3 text-left font-semibold text-[#475569] border-b border-[#e2e8f0] whitespace-nowrap"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dbPreviewData.rows.map((row, rowIndex) => (
                        <tr
                          key={rowIndex}
                          className="hover:bg-[#f8f9fa] transition-colors"
                        >
                          {dbPreviewData.columns.map((col) => (
                            <td
                              key={col}
                              className="px-4 py-3 text-[#334155] border-b border-[#e2e8f0] whitespace-nowrap font-mono text-xs"
                            >
                              {row[col]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center bg-[#f8f9fa] rounded-lg border border-[#e2e8f0]">
                  <p className="text-sm text-[#64748b]">No preview data available</p>
                </div>
              )}
            </div>

            {/* Footer Info */}
            <div className="bg-[#eff6ff] border border-[#bfdbfe] rounded-lg p-3">
              <p className="text-xs text-[#1e40af]">
                <span className="font-semibold">Note:</span> This is a preview of the
                database structure and sample data. Use the query interface above to
                explore the full dataset with natural language.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SqlIntelligence;
