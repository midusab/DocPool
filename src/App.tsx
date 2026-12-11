import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { FileBridgeProvider } from './context/FileBridgeContext';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { OverviewPage } from './pages/OverviewPage';
import { AssetsPage } from './pages/AssetsPage';
import { AssetDetailsPage } from './pages/AssetDetailsPage';
import { UploadPage } from './pages/UploadPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { ConversionsPage } from './pages/ConversionsPage';
import { ProcessingJobsPage } from './pages/ProcessingJobsPage';
import { StoragePage } from './pages/StoragePage';
import { DevelopersPage } from './pages/DevelopersPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ApiKeysPage } from './pages/ApiKeysPage';
import { WebhooksPage } from './pages/WebhooksPage';
import { SettingsPage } from './pages/SettingsPage';
import { DocsPage } from './pages/DocsPage';
import { AuthPage } from './pages/AuthPage';

export default function App() {
  return (
    <FileBridgeProvider>
      <BrowserRouter>
        <Routes>
          {/* Public DocPool Website */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<AuthPage mode="signin" />} />
          <Route path="/signup" element={<AuthPage mode="register" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          {/* DocPool Infrastructure Console */}
          <Route element={<AppShell />}>
            <Route path="dashboard" element={<OverviewPage />} />
            <Route path="assets" element={<AssetsPage />} />
            <Route path="assets/:assetId" element={<AssetDetailsPage />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="collections" element={<CollectionsPage />} />
            <Route path="conversions" element={<ConversionsPage />} />
            <Route path="jobs" element={<ProcessingJobsPage />} />
            <Route path="storage" element={<StoragePage />} />
            <Route path="developers" element={<DevelopersPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="api-keys" element={<ApiKeysPage />} />
            <Route path="webhooks" element={<WebhooksPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="docs" element={<DocsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            borderRadius: '8px',
            border: '1px solid #E2E8F0',
            fontSize: '12px',
          },
        }}
      />
    </FileBridgeProvider>
  );
}
