import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Interviews from "./pages/Interviews";
import Assignments from "./pages/Assignments";
import Contests from "./pages/Contests";
import Placements from "./pages/Placements";
import StudentSearch from "./pages/StudentSearch";
import DashboardLayout from "./components/layout/DashboardLayout";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout><Dashboard /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/interviews" element={
        <ProtectedRoute>
          <DashboardLayout><Interviews /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/assignments" element={
        <ProtectedRoute>
          <DashboardLayout><Assignments /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/contests" element={
        <ProtectedRoute>
          <DashboardLayout><Contests /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/placements" element={
        <ProtectedRoute>
          <DashboardLayout><Placements /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/dashboard/search" element={
        <ProtectedRoute>
          <DashboardLayout><StudentSearch /></DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <DataProvider>
            <AppRoutes />
          </DataProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
