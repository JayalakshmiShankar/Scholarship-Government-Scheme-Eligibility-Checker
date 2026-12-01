import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { EligibilityCheckerPage } from './pages/EligibilityCheckerPage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { PortalDirectoryPage } from './pages/PortalDirectoryPage';
import { SavedSchemesPage } from './pages/SavedSchemesPage';
import { SchemeGuidancePage } from './pages/SchemeGuidancePage';
import { AwarenessPage } from './pages/AwarenessPage';
import { AboutPage } from './pages/AboutPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { AuthPage } from './pages/AuthPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/eligibility" element={<EligibilityCheckerPage />} />
            <Route
              path="/scholarships"
              element={<DiscoveryPage presetMode="scholarships" />}
            />
            <Route
              path="/government-schemes"
              element={<DiscoveryPage presetMode="all" />}
            />
            <Route
              path="/central-schemes"
              element={<DiscoveryPage presetMode="central" />}
            />
            <Route
              path="/karnataka-schemes"
              element={<DiscoveryPage presetMode="karnataka" />}
            />
            <Route path="/directory" element={<PortalDirectoryPage />} />
            <Route path="/saved" element={<SavedSchemesPage />} />
            <Route path="/guidance" element={<SchemeGuidancePage />} />
            <Route path="/guidance/:slug" element={<SchemeGuidancePage />} />
            <Route path="/awareness" element={<AwarenessPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </AppProvider>
    </BrowserRouter>
  );
}
