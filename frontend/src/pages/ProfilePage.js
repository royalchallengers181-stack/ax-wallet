import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../config/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    setLoading(true);
    try {
      const res = await API.put('/auth/profile', { name, email });
      updateUser({ name, email });
      toast.success('Profile updated!');
      setEditing(false);
    } catch { toast.error('Could not update profile'); }
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const initial = user?.name?.[0]?.toUpperCase() || '?';

  const menuItems = [
    { icon: '📋', label: 'Transaction History', onClick: () => navigate('/transactions') },
    { icon: '👥', label: 'Refer & Earn', onClick: () => navigate('/referral') },
    { icon: '🎧', label: 'Customer Support', onClick: () => navigate('/support') },
    { icon: '🔒', label: 'Privacy Policy', onClick: () => {} },
    { icon: '📄', label: 'Terms of Service', onClick: () => {} },
  ];

  return (
    <div className="page">
      <div className="header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>←</button>
        <span className="header-title">Profile</span>
        <button onClick={() => setEditing(!editing)} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif' }}>
          {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>

      <div style={{ padding: '28px 16px 0' }}>
        {/* Avatar */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div className="profile-avatar">{initial}</div>
          {editing ? (
            <div style={{ textAlign: 'left' }}>
              <div className="input-group">
                <label>Full Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
              </div>
              <div className="input-group">
                <label>Email (optional)</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" />
              </div>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          ) : (
            <>
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22 }}>{user?.name || 'Set your name'}</h2>
              <p style={{ color: 'var(--text3)', fontSize: 14, marginTop: 4 }}>{user?.phone}</p>
              {user?.email && <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 2 }}>{user.email}</p>}
            </>
          )}
        </div>

        {/* Stats */}
        {!editing && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
              <div className="profile-stat">
                <span className="profile-stat-value">₹{(user?.balance || 0).toLocaleString()}</span>
                <span className="profile-stat-label">Balance</span>
              </div>
              <div className="profile-stat">
                <span className="profile-stat-value">₹{(user?.totalEarned || 0).toLocaleString()}</span>
                <span className="profile-stat-label">Total Earned</span>
              </div>
              <div className="profile-stat">
                <span className="profile-stat-value">{user?.referralCount || 0}</span>
                <span className="profile-stat-label">Referrals</span>
              </div>
            </div>

            {/* Referral Code */}
            <div className="referral-code-box" style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600, marginBottom: 6 }}>YOUR REFERRAL CODE</div>
              <div className="referral-code" style={{ fontSize: 22 }}>{user?.referralCode}</div>
              <button
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, fontSize: 13, cursor: 'pointer', marginTop: 8, fontFamily: 'DM Sans,sans-serif' }}
                onClick={() => { navigator.clipboard.writeText(user?.referralCode); toast.success('Copied!'); }}
              >
                📋 Copy Code
              </button>
            </div>

            {/* Menu */}
            <div className="card" style={{ marginBottom: 16 }}>
              {menuItems.map((item, i) => (
                <button
                  key={i}
                  onClick={item.onClick}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14, width: '100%',
                    padding: '14px 0', background: 'none', border: 'none',
                    borderBottom: i < menuItems.length - 1 ? '1px solid var(--border)' : 'none',
                    cursor: 'pointer', textAlign: 'left', fontFamily: 'DM Sans,sans-serif'
                  }}
                >
                  <span style={{ fontSize: 20 }}>{item.icon}</span>
                  <span style={{ flex: 1, fontWeight: 600, color: 'var(--text)', fontSize: 15 }}>{item.label}</span>
                  <span style={{ color: 'var(--text3)' }}>›</span>
                </button>
              ))}
            </div>

            {/* Logout */}
            <button
              className="btn"
              onClick={handleLogout}
              style={{ background: '#FEE2E2', color: 'var(--danger)', border: 'none', fontWeight: 700 }}
            >
              🚪 Logout
            </button>

            <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text3)', marginTop: 20 }}>
              AX Wallet v1.0.0 • Made with ❤️ in India
            </p>
          </>
        )}
      </div>
    </div>
  );
}
