import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './layouts/AppShell';
import { Dashboard } from './pages/Dashboard';
import { Organizations } from './pages/Organizations';
import { DocumentView } from './pages/DocumentView';
import { Configurations } from './pages/Configurations';
import { Contacts } from './pages/Contacts';
import { Domains } from './pages/Domains';
import { Networks } from './pages/Networks';
import { SSL } from './pages/SSL';
import { Integrations } from './pages/Integrations';
import { AuthLayout } from './layouts/AuthLayout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { useAuthStore } from './store/useAuthStore';
import PasswordDashboard from './pages/passwords/PasswordDashboard';
import PasswordListPage from './pages/passwords/PasswordListPage';
import ShareAccessPage from './pages/passwords/ShareAccessPage';
import { OrganizationDetail } from './pages/OrganizationDetail';
import { AssetDetail } from './pages/AssetDetail';
import HealthCenter from './pages/passwords/HealthCenter';
import CategoryManagement from './pages/passwords/CategoryManagement';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((state) => state.token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="/share/:token" element={<ShareAccessPage />} />

        <Route path="/" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="organizations" element={<Organizations />} />
          <Route path="organizations/:id" element={<OrganizationDetail />} />
          <Route path="passwords" element={<PasswordDashboard />} />
          <Route path="passwords/all" element={<PasswordListPage />} />
          <Route path="passwords/health" element={<HealthCenter />} />
          <Route path="passwords/categories" element={<CategoryManagement />} />
          <Route path="documents/new" element={<DocumentView />} />
          <Route path="documents/:id" element={<DocumentView />} />
          <Route path="configurations" element={<Configurations />} />
          <Route path="configurations/:id" element={<AssetDetail />} />
          <Route path="contacts" element={<Contacts />} />
          <Route path="domains" element={<Domains />} />
          <Route path="networks" element={<Networks />} />
          <Route path="ssl" element={<SSL />} />
          <Route path="vaultconnect" element={<Integrations />} />
          <Route path="*" element={<div className="text-slate-400">Work in progress...</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
