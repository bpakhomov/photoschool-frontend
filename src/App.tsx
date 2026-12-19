import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/authStore';
import type { User } from './types/user';
import LoginPage from './pages/LoginPage';
import ApplicationsPage from './pages/ApplicationsPage';
import ApplicationFormPage from './pages/ApplicationFormPage';
import AdminUsersPage from './pages/AdminUsersPage';
import Layout from './components/Layout';

function RequireAuth({ children }: { children: JSX.Element }) {
  const user = useAuth(s => s.user);
  const initialized = useAuth(s => s.initialized);
  if (!initialized) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Загрузка…</div>;
  }
  return user ? children : <Navigate to="/login" replace />;
}

function RequireAdmin({ children }: { children: JSX.Element }) {
  const user = useAuth(s => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'master_manager') return <Navigate to="/applications" replace />;
  return children;
}

export default function App() {
  const refresh = useAuth(s => s.refresh);
  const initialized = useAuth(s => s.initialized);

  useEffect(() => {
    if (!initialized) refresh();
  }, [initialized, refresh]);

  useEffect(() => {
    const onLogout = () => useAuth.setState({ user: null });
    const onRefreshed = (e: Event) => {
      const detail = (e as CustomEvent<User>).detail;
      if (detail) useAuth.setState({ user: detail });
    };
    window.addEventListener('auth:logout', onLogout);
    window.addEventListener('auth:refreshed', onRefreshed);
    return () => {
      window.removeEventListener('auth:logout', onLogout);
      window.removeEventListener('auth:refreshed', onRefreshed);
    };
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index element={<Navigate to="/applications" replace />} />
        <Route path="applications" element={<ApplicationsPage />} />
        <Route path="applications/new" element={<ApplicationFormPage mode="create" />} />
        <Route path="applications/:id/edit" element={<ApplicationFormPage mode="edit" />} />
        <Route path="admin" element={<RequireAdmin><AdminUsersPage /></RequireAdmin>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}