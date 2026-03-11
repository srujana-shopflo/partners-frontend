import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VerifyOtp from "./pages/VerifyOtp";
import Accounts from "./pages/Accounts";
import Commissions from "./pages/Commissions";
import Profile from "./pages/Profile";
import ReferMerchant from "./pages/ReferMerchant";
import Invoices from "./pages/Invoices";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route 
              path="/dashboard/accounts" 
              element={<ProtectedRoute><Accounts /></ProtectedRoute>} 
            />
            <Route 
              path="/dashboard/commissions" 
              element={<ProtectedRoute><Commissions /></ProtectedRoute>} 
            />
            <Route 
              path="/dashboard/refer" 
              element={<ProtectedRoute><ReferMerchant /></ProtectedRoute>} 
            />
            <Route 
              path="/dashboard/invoices" 
              element={<ProtectedRoute><Invoices /></ProtectedRoute>} 
            />
            <Route 
              path="/dashboard/profile" 
              element={<ProtectedRoute><Profile /></ProtectedRoute>} 
            />
            <Route path="/dashboard" element={<Navigate to="/dashboard/accounts" replace />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
