import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NusaNavbar } from './components/nusa/NusaNavbar';
import { NusaFooter } from './components/nusa/NusaFooter';
import { LanguageProvider } from './contexts/LanguageContext';
import { HomePage } from './pages/website/HomePage';
import { LegalPage } from './pages/website/LegalPage';
import { WorkplaceRouter } from './pages/workplace/WorkplaceRouter';

function HashScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const id = hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

function CorporateShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#101B2B]">
      <NusaNavbar />
      <div className="flex-1">{children}</div>
      <NusaFooter />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <BrowserRouter>
          <HashScrollHandler />
          <Routes>
            {/* Unified Authenticated NUSA Workspace Portal */}
            <Route path="/app/*" element={<WorkplaceRouter />} />
            <Route path="/workplace/*" element={<WorkplaceRouter />} />
            <Route path="/login" element={<Navigate to="/app" replace />} />

            {/* Official NUSA Corporate Landing Page (nusatech.asia) */}
            <Route
              path="/"
              element={
                <CorporateShell>
                  <HomePage />
                </CorporateShell>
              }
            />
            <Route
              path="/privacy"
              element={
                <CorporateShell>
                  <LegalPage doc="privacy" />
                </CorporateShell>
              }
            />
            <Route
              path="/terms"
              element={
                <CorporateShell>
                  <LegalPage doc="terms" />
                </CorporateShell>
              }
            />

            {/* Clean redirects from legacy corporate routes to section anchors */}
            <Route path="/about" element={<Navigate to="/#about" replace />} />
            <Route path="/company" element={<Navigate to="/#about" replace />} />
            <Route path="/innovation" element={<Navigate to="/#technology" replace />} />
            <Route path="/what-we-do" element={<Navigate to="/#what-we-do" replace />} />
            <Route path="/capabilities" element={<Navigate to="/#what-we-do" replace />} />
            <Route path="/platform" element={<Navigate to="/#products" replace />} />
            <Route path="/products" element={<Navigate to="/#products" replace />} />
            <Route path="/products/*" element={<Navigate to="/#products" replace />} />
            <Route path="/solutions" element={<Navigate to="/#what-we-do" replace />} />
            <Route path="/solutions/*" element={<Navigate to="/#what-we-do" replace />} />
            <Route path="/ai-assistants" element={<Navigate to="/#technology" replace />} />
            <Route path="/pak-bos" element={<Navigate to="/#technology" replace />} />
            <Route path="/industries" element={<Navigate to="/#markets" replace />} />
            <Route path="/industries/*" element={<Navigate to="/#markets" replace />} />
            <Route path="/insights" element={<Navigate to="/#insights" replace />} />
            <Route path="/insights/*" element={<Navigate to="/#insights" replace />} />
            <Route path="/resources" element={<Navigate to="/#insights" replace />} />
            <Route path="/resources/*" element={<Navigate to="/#insights" replace />} />
            <Route path="/roadmap" element={<Navigate to="/#about" replace />} />
            <Route path="/pricing" element={<Navigate to="/#contact" replace />} />
            <Route path="/partnership" element={<Navigate to="/#contact" replace />} />
            <Route path="/contact" element={<Navigate to="/#contact" replace />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
