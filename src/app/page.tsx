'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/lib/store';
// Dar Quran - Main Router
import { LandingPage } from '@/components/dar-quran/LandingPage';
import { LoginPage } from '@/components/dar-quran/LoginPage';
import { SignupPage } from '@/components/dar-quran/SignupPage';
import { PendingPage } from '@/components/dar-quran/PendingPage';
import { AdminDashboard } from '@/components/dar-quran/dashboards/AdminDashboard';
import { ProfDashboard } from '@/components/dar-quran/dashboards/ProfDashboard';
import { ParentDashboard } from '@/components/dar-quran/dashboards/ParentDashboard';

export default function Home() {
  const { currentView, isAuthenticated, currentUser } = useAppStore();

  // Redirect based on auth status
  useEffect(() => {
    if (!isAuthenticated && currentView !== 'landing' && currentView !== 'login' && currentView !== 'signup') {
      useAppStore.getState().setCurrentView('landing');
    }
  }, [isAuthenticated, currentView]);

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage />;
      case 'login':
        return <LoginPage />;
      case 'signup':
        return <SignupPage />;
      case 'pending':
        return <PendingPage />;
      case 'admin-dashboard':
        return currentUser?.role === 'admin' ? <AdminDashboard /> : <LandingPage />;
      case 'prof-dashboard':
        return currentUser?.role === 'prof' ? <ProfDashboard /> : <LandingPage />;
      case 'parent-dashboard':
        return currentUser?.role === 'parent' ? <ParentDashboard /> : <LandingPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <main className="min-h-screen">
      {renderView()}
    </main>
  );
}
