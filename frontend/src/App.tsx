import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';

type User = {
  id: string;
  name: string;
  age: number;
  location: string;
  bio: string;
  photos: string[];
  interests: string[];
};

type AppState = 'landing' | 'auth' | 'dashboard';

function App() {
  const [currentState, setCurrentState] = useState<AppState>('landing');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentState('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentState('landing');
  };

  const handleGetStarted = () => {
    setAuthMode('register');
    setCurrentState('auth');
  };

  const handleSignIn = () => {
    setAuthMode('login');
    setCurrentState('auth');
  };

  if (currentState === 'landing') {
    return <LandingPage onGetStarted={handleGetStarted} onSignIn={handleSignIn} />;
  }

  if (currentState === 'auth') {
    return (
      <AuthPage
        mode={authMode}
        onLogin={handleLogin}
        onModeChange={setAuthMode}
        onBack={() => setCurrentState('landing')}
      />
    );
  }

  return <Dashboard user={currentUser!} onLogout={handleLogout} />;
}

export default App;