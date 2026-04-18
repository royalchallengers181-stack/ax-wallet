import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div style={{
          width: 64, height: 64, borderRadius: 20,
          background: 'linear-gradient(135deg,#2563EB,#8B5CF6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, marginBottom: 16,
          animation: 'pulse 1.5s ease-in-out infinite'
        }}>💎</div>
        <div className="spinner" />
        <p style={{ color: 'var(--text3)', fontSize: 14, marginTop: 12 }}>Loading AX Wallet...</p>
        <style>{`@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}`}</style>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}
