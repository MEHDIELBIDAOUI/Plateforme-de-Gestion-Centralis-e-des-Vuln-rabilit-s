import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';

// Pages SOC
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vulnerabilities from './pages/Vulnerabilities';
import Assets from './pages/Assets';
import AdvancedSearch from './pages/AdvancedSearch';
import History from './pages/History';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Settings from './pages/Settings';
import Scans from './pages/Scans';
import ScanDetails from './pages/ScanDetails';
import Landing from './pages/Landing';
import AttackSurface from './pages/AttackSurface';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-soc-dark flex flex-col items-center justify-center gap-4 text-cyber-cyan font-mono">
        <div className="w-12 h-12 border-4 border-cyber-cyan border-t-transparent rounded-full animate-spin shadow-glow-cyan"></div>
        <p className="animate-pulse font-bold tracking-widest text-xs uppercase">Authentification de la session SOC...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Page d'accueil publique */}
      <Route path="/" element={<Landing />} />

      {/* Route de connexion */}
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />

      {/* Routes protégées sous la structure du SOC Layout */}
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/vulnerabilities" element={<Vulnerabilities />} />
        <Route path="/assets" element={<Assets />} />
        <Route path="/attack-surface" element={<AttackSurface />} />
        <Route path="/search" element={<AdvancedSearch />} />
        <Route path="/scans" element={<Scans />} />
        <Route path="/scans/:id" element={<ScanDetails />} />
        <Route path="/history" element={<History />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/users" element={<Users />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Reste -> Dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
