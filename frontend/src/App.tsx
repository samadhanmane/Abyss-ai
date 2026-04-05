import { useEffect, useState, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuthStore } from "@/store/analysisStore";
import SplashScreen from "@/components/SplashScreen";
import OceanBackground from "@/components/ocean/OceanBackground";
import ProjectLayout from "@/components/layout/ProjectLayout";

// Auth pages
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VerifyPendingPage from "./pages/VerifyPendingPage";

// App pages
import RoleSelectPage from "./pages/RoleSelectPage";
import ProjectsPage from "./pages/ProjectsPage";
import DashboardPage from "./pages/DashboardPage";
import RequestsPage from "./pages/RequestsPage";
import DataRoomPage from "./pages/DataRoomPage";
import UploadPage2 from "./pages/UploadPage2";
import AuditPage from "./pages/AuditPage";
import PlanningPage from "./pages/PlanningPage";
import AuditTrailPage from "./pages/AuditTrailPage";
import FinancePage from "./pages/FinancePage";
import KnowledgePage from "./pages/KnowledgePage";
import InsightsPage from "./pages/InsightsPage";
import TeamPage from "./pages/TeamPage";
import PrivacyPage from "./pages/PrivacyPage";
import NotFound from "./pages/NotFound";
import CookieConsent from "./components/ui/CookieConsent";

const queryClient = new QueryClient();

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const userLoaded = useAuthStore((s) => s.userLoaded);
  if (!isAuthenticated) return <Navigate to="/signin" />;
  // Wait for user data to load before checking verification
  if (!userLoaded) return null;
  if (user?.is_verified === false) return <Navigate to="/verify-pending" />;
  return <>{children}</>;
}

function RequireAuthAndPerspective({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const userLoaded = useAuthStore((s) => s.userLoaded);
  if (!isAuthenticated) return <Navigate to="/signin" />;
  // Wait for user data to load before checking perspective
  if (!userLoaded) return null;
  if (user?.is_verified === false) return <Navigate to="/verify-pending" />;
  if (!user?.perspective) return <Navigate to="/role" />;
  return <>{children}</>;
}

function WithProjectLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth><ProjectLayout>{children}</ProjectLayout></RequireAuth>;
}

function AppInner() {
  const { loadUser } = useAuthStore();
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  useEffect(() => {
    loadUser();
    const saved = localStorage.getItem('aidd_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    document.documentElement.style.colorScheme = saved;
  }, []);

  return (
    <>
      {showSplash && <SplashScreen onComplete={handleSplashDone} />}
      <OceanBackground />
      <BrowserRouter>
        <Routes>
          {/* Auth */}
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/verify-pending" element={<VerifyPendingPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Role + Projects + Knowledge */}
          <Route path="/role" element={<RequireAuth><RoleSelectPage /></RequireAuth>} />
          <Route path="/knowledge" element={<RequireAuth><KnowledgePage /></RequireAuth>} />
          <Route path="/insights" element={<RequireAuth><InsightsPage /></RequireAuth>} />
          <Route path="/projects" element={<RequireAuthAndPerspective><ProjectsPage /></RequireAuthAndPerspective>} />

          {/* Project pages (with nav sidebar) */}
          <Route path="/dashboard" element={<WithProjectLayout><DashboardPage /></WithProjectLayout>} />
          <Route path="/requests" element={<WithProjectLayout><RequestsPage /></WithProjectLayout>} />
          <Route path="/dataroom" element={<WithProjectLayout><DataRoomPage /></WithProjectLayout>} />
          <Route path="/planning" element={<WithProjectLayout><PlanningPage /></WithProjectLayout>} />
          <Route path="/audit" element={<WithProjectLayout><AuditPage /></WithProjectLayout>} />
          <Route path="/finance" element={<WithProjectLayout><FinancePage /></WithProjectLayout>} />
          <Route path="/activity" element={<WithProjectLayout><AuditTrailPage /></WithProjectLayout>} />
          <Route path="/upload" element={<WithProjectLayout><UploadPage2 /></WithProjectLayout>} />
          <Route path="/team" element={<WithProjectLayout><TeamPage /></WithProjectLayout>} />

          <Route path="/privacy" element={<PrivacyPage />} />

          {/* Default + 404 */}
          <Route path="/" element={<RequireAuth><Navigate to="/projects" /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppInner />
      <CookieConsent />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
