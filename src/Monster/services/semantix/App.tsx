import React from "react";
import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Semantix from "./pages/Semantix";
import NotFound from "./pages/NotFound";
import Admin from "./pages/Admin";
import YandexSuccess from "./components/YandexSuccess";
import GoogleSuccess from "./components/GoogleSuccess";

const queryClient = new QueryClient();

// @ts-ignore
const App = () => (
  <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Semantix />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/auth/yandex/success" element={<YandexSuccess />} />
          <Route path="/auth/google/success" element={<GoogleSuccess />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
  </QueryClientProvider>
);

export default App;
