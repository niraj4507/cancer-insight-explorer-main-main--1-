import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { DataProvider } from "./context/DataContext";
import Dashboard from "./pages/Dashboard";
import Preprocessing from "./pages/Preprocessing";
import Visualization from "./pages/Visualization";
import Clustering from "./pages/Clustering";
import OLAP from "./pages/OLAP";
import Prediction from "./pages/Prediction";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <DataProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/preprocessing" element={<Preprocessing />} />
              <Route path="/visualization" element={<Visualization />} />
              <Route path="/clustering" element={<Clustering />} />
              <Route path="/olap" element={<OLAP />} />
              <Route path="/prediction" element={<Prediction />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </DataProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
