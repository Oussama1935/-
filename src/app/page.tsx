'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { LandingPage } from '@/components/dar-quran/LandingPage';
import { LoginPage } from '@/components/dar-quran/LoginPage';
import { SignupPage } from '@/components/dar-quran/SignupPage';
import { PendingPage } from '@/components/dar-quran/PendingPage';
import { AdminDashboard } from '@/components/dar-quran/dashboards/AdminDashboard';
import { ProfDashboard } from '@/components/dar-quran/dashboards/ProfDashboard';
import { ParentDashboard } from '@/components/dar-quran/dashboards/ParentDashboard';
import { useMemo } from 'react';

export default function Home() {
  // Use selectors to prevent unnecessary re-renders
  const currentView = useAppStore((s) => s.currentView);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const currentUser = useAppStore((s) => s.currentUser);

  useEffect(() => {
    if (!isAuthenticated && currentView !== 'landing' && currentView !== 'login' && currentView !== 'signup') {
      useAppStore.getState().setCurrentView('landing');
    }
  }, [isAuthenticated, currentView]);

  // Memoize the view to prevent unnecessary unmount/remount
  const view = useMemo(() => {
    switch (currentView) {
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
      case 'landing':
      default:
        return <LandingPage />;
    }
  }, [currentView, currentUser?.role]);

  return (
    <main className="min-h-screen">
      {view}
    </main>
  );
}
