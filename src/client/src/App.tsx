import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Menu } from './pages/Menu';
import { Stash } from './pages/Stash';
import { Chefmate } from './pages/Chefmate';
import { Login } from './components/Login';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};

const AppRoutes = () => {
    const { user, loading } = useAuth();
    
    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
                
                <Route path="/" element={
                    <ProtectedRoute>
                        <Menu />
                    </ProtectedRoute>
                } />
                
                <Route path="/stash" element={
                    <ProtectedRoute>
                        <Stash />
                    </ProtectedRoute>
                } />
                
                <Route path="/chefmate" element={
                    <ProtectedRoute>
                        <Chefmate />
                    </ProtectedRoute>
                } />
            </Routes>
        </BrowserRouter>
    );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
