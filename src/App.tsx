import { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import PublicLayout from "./components/PublicLayout";
import ScrollToTop from "./components/ScrollToTop";
import Index from "./pages/Index";

const queryClient = new QueryClient();
const AdminRoute = lazy(() => import("./components/AdminRoute"));
const AdminPanelLayout = lazy(() => import("./components/AdminPanelLayout"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const AdminDiscountsPage = lazy(() => import("./pages/AdminDiscountsPage"));
const AdminHomepagePage = lazy(() => import("./pages/AdminHomepagePage"));
const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage"));
const AdminReviewsPage = lazy(() => import("./pages/AdminReviewsPage"));
const BlogsPage = lazy(() => import("./pages/BlogsPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const DuctedAirConditioning = lazy(() => import("./components/DuctedAirConditioning"));
const DuctedGasHeating = lazy(() => import("./components/DuctedGasHeating"));
const EvaporateAirConditioning = lazy(() => import("./components/EvaporateAirConditioning"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ServiceDetailPage = lazy(() => import("./pages/ServiceDetailPage"));
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const SplitSystemInstallation = lazy(() => import("./components/SplitSystemInstallation"));
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ScrollToTop />
        <Suspense fallback={<main className="min-h-screen" />}>
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminPanelLayout />
                </AdminRoute>
              }
            >
              <Route index element={<Navigate to="homepage" replace />} />
              <Route path="homepage" element={<AdminHomepagePage />} />
              <Route path="discounts" element={<AdminDiscountsPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
            </Route>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/services/central-ducted-air-conditioning" element={<DuctedAirConditioning />} />
              <Route path="/services/ducted-gas-heating-adelaide" element={<DuctedGasHeating />} />
              <Route path="/services/evaporative-air-conditioning" element={<EvaporateAirConditioning />} />
              <Route path="/services/evaporative-cooler" element={<Navigate to="/services/evaporative-air-conditioning" replace />} />
              <Route path="/services/split-type-air-conditioning" element={<SplitSystemInstallation />} />
              <Route path="/services/split-type-air-conditioning-unit" element={<Navigate to="/services/split-type-air-conditioning" replace />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
