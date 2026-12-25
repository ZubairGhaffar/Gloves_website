import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { PublicLayout } from './layouts/PublicLayout';
import { ToastHost } from './components/ToastHost';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { QuotePage } from './pages/QuotePage';
import { CustomManufacturingPage } from './pages/CustomManufacturingPage';
import { AboutPage } from './pages/AboutPage';
import { ExhibitionsPage } from './pages/ExhibitionsPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { AdminAuthGate } from './admin/AdminAuthGate';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/quote" element={<QuotePage />} />
              <Route path="/custom-manufacturing" element={<CustomManufacturingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/exhibitions" element={<ExhibitionsPage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/catalog" element={<CatalogPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<LegalPage type="privacy" />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />
            </Route>
            <Route path="/admin/*" element={<AdminAuthGate />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <ToastHost />
      </MotionConfig>
    </QueryClientProvider>
  );
}
