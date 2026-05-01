import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CinematicUX } from "./components/CinematicUX";
import { MouseProvider } from "./context/MouseContext";
import Access from "./pages/Access";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <MouseProvider>
        <Toaster />
        <CinematicUX />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/access" element={<Access />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </MouseProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
