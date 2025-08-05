import React from "react";
// import { Toaster } from "@/components/ui/toaster";
// import { Toaster as Sonner } from "@/components/ui/sonner";
// import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Semantix from "./Monster/services/semantix/pages/Semantix.tsx";
// import NotFound from "./pages/NotFound";
// import Admin from "./pages/Admin";
// import YandexSuccess from "./components/YandexSuccess.tsx";
// import GoogleSuccess from "./components/GoogleSuccess.tsx";

import MonsterApp from './Monster/MonsterApp';


const queryClient = new QueryClient();

const App = () => (
    <QueryClientProvider client={queryClient}>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<MonsterApp />} />
                {/*<Route path="/" element={<Semantix />} />*/}
                {/*<Route path="/auth/yandex/success" element={<YandexSuccess />} />*/}
                {/*<Route path="/auth/google/success" element={<GoogleSuccess />} />*/}
                {/*/!* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE *!/*/}
                {/*<Route path="*" element={<NotFound />} />*/}
            </Routes>
        </BrowserRouter>
    </QueryClientProvider>
);

export default App;
