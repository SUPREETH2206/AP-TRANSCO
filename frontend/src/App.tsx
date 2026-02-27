import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuthStore } from './store/authStore';
import React, { useEffect, useState } from 'react';

// Lazy load pages for performance
const Landing = React.lazy(() => import('./pages/Landing'));
const Login = React.lazy(() => import('./pages/Login'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const CommandCenter = React.lazy(() => import('./pages/CommandCenter'));
const CasesList = React.lazy(() => import('./pages/CasesList'));
const CaseDetail = React.lazy(() => import('./pages/CaseDetail'));
const IngestConsole = React.lazy(() => import('./pages/IngestConsole'));
const UsersList = React.lazy(() => import('./pages/UsersList'));
const AccessLogs = React.lazy(() => import('./pages/AccessLogs'));
const ConsumerHistory = React.lazy(() => import('./pages/ConsumerHistory'));
const Settings = React.lazy(() => import('./pages/Settings'));
const GridStandards = React.lazy(() => import('./pages/GridStandards'));

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

function App() {
  useEffect(() => {
    const scale = localStorage.getItem('font-scale') || '1.0';
    document.documentElement.style.setProperty('--font-scale', scale);
  }, []);

  return (
    <BrowserRouter>
      <React.Suspense fallback={<div className="flex h-screen w-full items-center justify-center bg-background text-primary animate-pulse font-semibold">Loading AP TRANSCO PTIS...</div>}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/standards" element={<GridStandards />} />

          {/* Protected Routes inside Layout */}
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="command-center" element={<CommandCenter />} />
            <Route path="cases" element={<CasesList />} />
            <Route path="cases/:id" element={<CaseDetail />} />
            <Route path="ingest" element={<IngestConsole />} />
            <Route path="history" element={<ProtectedRoute><ConsumerHistory /></ProtectedRoute>} />
            <Route path="settings" element={<Settings />} />

            {/* Admin Only Routes */}
            <Route path="access-logs" element={<AdminRoute><AccessLogs /></AdminRoute>} />
            <Route path="users" element={<AdminRoute><UsersList /></AdminRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </React.Suspense>
    </BrowserRouter>
  );
}

export default App;
