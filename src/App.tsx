import React from "react";
import { Toaster } from "./Monster/services/semantix/components/ui/toaster";
import { Toaster as Sonner } from "./Monster/services/semantix/components/ui/sonner";
import { TooltipProvider } from "./Monster/services/semantix/components/ui/tooltip";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
// import NotFound from "./pages/NotFound";
// import Admin from "./pages/Admin";
// import YandexSuccess from "./components/YandexSuccess.tsx";
// import GoogleSuccess from "./components/GoogleSuccess.tsx";

import MonsterApp from './Monster/MonsterApp';


const queryClient = new QueryClient();

const App = () => (
    <QueryClientProvider client={queryClient}>
        <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<MonsterApp />} />
                    {/*<Route path="/auth/yandex/success" element={<YandexSuccess />} />*/}
                    {/*<Route path="/auth/google/success" element={<GoogleSuccess />} />*/}
                    {/*/!* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE *!/*/}
                    {/*<Route path="*" element={<NotFound />} />*/}
                </Routes>
            </BrowserRouter>
        </TooltipProvider>
    </QueryClientProvider>
);

export default App;
