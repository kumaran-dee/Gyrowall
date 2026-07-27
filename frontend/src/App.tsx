import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { EditorPage } from './pages/EditorPage';
import { DashboardPage } from './pages/DashboardPage';
import { AuthPage } from './pages/AuthPage';
import { useAuthStore } from './store/useAuthStore';
import { api } from './services/api';

const App: React.FC = () => {
  const { login, logout, token } = useAuthStore();

  // Validate active JWT session on app load
  useEffect(() => {
    const validateSession = async () => {
      if (!token) return;

      try {
        const response = await api.get('/auth/me');
        login(token, response.data.user);
      } catch (err) {
        console.error('Session validation failed:', err);
        logout();
      }
    };

    validateSession();
  }, [token, login, logout]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/editor" element={<EditorPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/auth" element={<AuthPage />} />
        {/* Fallback routing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
