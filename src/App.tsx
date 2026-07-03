import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Workspace from './components/Workspace';
import AuthPage from './components/AuthPage';
import { supabase } from './supabaseClient';

export default function App() {
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'workspace'>(() => {
    const savedUser = localStorage.getItem('sv_user');
    return savedUser ? 'workspace' : 'landing';
  });

  const [user, setUser] = useState<{ name: string; school: string; email: string } | null>(() => {
    const savedUser = localStorage.getItem('sv_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, school')
          .eq('id', session.user.id)
          .single();

        const userData = {
          name: profile?.name || session.user.user_metadata?.name || 'Alex Chen',
          school: profile?.school || session.user.user_metadata?.school || 'Stanford University',
          email: session.user.email || '',
        };
        localStorage.setItem('sv_user', JSON.stringify(userData));
        setUser(userData);
        setView('workspace');
      } else {
        localStorage.removeItem('sv_user');
        setUser(null);
        setView('landing');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleStart = () => {
    setView('register');
  };

  const handleLogin = () => {
    setView('login');
  };

  const handleBackToHome = () => {
    setView('landing');
  };

  const handleAuthSuccess = (userData: { name: string; school: string; email: string }) => {
    setUser(userData);
    setView('workspace');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('sv_user');
    setUser(null);
    setView('landing');
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {view === 'workspace' ? (
        <Workspace onLogout={handleLogout} />
      ) : view === 'login' ? (
        <AuthPage initialMode="login" onBackToHome={handleBackToHome} onAuthSuccess={handleAuthSuccess} />
      ) : view === 'register' ? (
        <AuthPage initialMode="register" onBackToHome={handleBackToHome} onAuthSuccess={handleAuthSuccess} />
      ) : (
        <LandingPage onStart={handleStart} onLogin={handleLogin} />
      )}
    </div>
  );
}
