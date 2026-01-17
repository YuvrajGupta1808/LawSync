import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import BrowsingAgent from "./pages/BrowsingAgent";
import ChatAgent from "./pages/ChatAgent";
import DeepAgent from "./pages/DeepAgent";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import ScoutAgent from "./pages/ScoutAgent";
import ScoutDetail from "./pages/ScoutDetail";
import Settings from "./pages/Settings";
import SqlIntelligence from "./pages/SqlIntelligence";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browsing" element={<BrowsingAgent />} />
          <Route path="/scout" element={<ScoutAgent />} />
          <Route path="/scout/:scoutId" element={<ScoutDetail />} />
          <Route path="/chat" element={<ChatAgent />} />
          <Route path="/deep" element={<DeepAgent />} />
          <Route path="/sql" element={<SqlIntelligence />} />
          <Route path="/settings" element={<Settings />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
