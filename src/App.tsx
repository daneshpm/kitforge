import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './components/layout/AppLayout';
import { PageSkeleton } from './components/layout/PageParts';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

const HomePage = lazy(() => import('./pages/HomePage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const DirectoryPage = lazy(() => import('./pages/DirectoryPage'));
const ToolPage = lazy(() => import('./pages/ToolPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const GuidesIndexPage = lazy(() => import('./pages/GuidesPage').then((m) => ({ default: m.GuidesIndexPage })));
const GuidePage = lazy(() => import('./pages/GuidesPage').then((m) => ({ default: m.GuidePage })));
const InfoPage = lazy(() => import('./pages/InfoPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout>
          <ErrorBoundary fallbackTitle="Page Error">
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/category/:categoryId" element={<CategoryPage />} />
                <Route path="/directory" element={<DirectoryPage />} />
                <Route path="/tool/:toolId" element={<ToolPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/guides" element={<GuidesIndexPage />} />
                <Route path="/guides/:slug" element={<GuidePage />} />
                <Route path="/about" element={<InfoPage page="about" />} />
                <Route path="/privacy" element={<InfoPage page="privacy" />} />
                <Route path="/terms" element={<InfoPage page="terms" />} />
                <Route path="/contact" element={<InfoPage page="contact" />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </AppLayout>
      </BrowserRouter>
    </AppProvider>
  );
}
