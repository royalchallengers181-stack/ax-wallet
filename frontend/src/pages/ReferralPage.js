import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../config/api';
import toast from 'react-hot-toast';

export default function ReferralPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const referralLink = `${window.location.origin}/login?ref=${user?.referralCode}`;

  useEffect(() => {
    API.get('/wallet/referral-stats')
      .then(r => setStats(r.data))
      .catch(() => toast.error('Could not load referral data'))
      .finally(() => setLoading(false));
  }, []);

  const copyCode = () => {
    navigator.clipboard.writeText(user?.referralCode || '');
    toast.success('Referral code copied! 📋');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied! 🔗');
  };

  const shareWhatsApp = () => {
    const msg = `Hey! Use my AX Wallet referral code *${user?.referralCode}* and get ₹50 bonus! Sign up here: ${referralLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="page">
      <div className="header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>←</button>
        <span className="header-title">Refer & Earn</span>
        <div />
      </div>

      <div style={{ padding: '20px 16px' }}>
        {/* Hero */}
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#2563EB)', borderRadius: 'var(--radius-lg)', padding: '28px 24px', textAlign: 'center', color: 'white', marginBottom: 20 }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>🎁</div>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 24, marginBottom: 8 }}>Invite & Earn ₹50!</h2>
          <p style={{ opacity: 0.85, fontSize: 14, lineHeight: 1.6 }}>
            Invite your friends to AX Wallet. When they sign up using your code, <strong>you both win!</strong>
          </p>
        </div>

        {/* Stats */}
        {!loading && stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
            {[
              { label: 'Friends Invited', value: stats.referralCount || 0, icon: '👥' },
              { label: 'Earned', value: `₹${stats.referralEarnings || 0}`, icon: '💰' },
              { label: 'Per Referral', value: '₹50', icon: '🎯' },
            ].map(s => (
              <div key={s.label} className="card" style={{ textAlign: 'center', padding: 16 }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
                <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 18, color: 'var(--primary)' }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4, fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Referral Code */}
        <div className="referral-code-box" style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Your Referral Code</div>
          <div className="referral-code">{user?.referralCode}</div>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={copyCode}>
            📋 Copy Code
          </button>
        </div>

        {/* Share buttons */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <button className="btn btn-outline" style={{ flex: 1 }} onClick={copyLink}>🔗 Copy Link</button>
          <button
            className="btn"
            style={{ flex: 1, background: '#25D366', color: 'white', border: 'none' }}
            onClick={shareWhatsApp}
          >
            💬 WhatsApp
          </button>
        </div>

        {/* How it works */}
        <div className="card">
          <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>How it works</div>
          {[
            { step: '1', text: 'Share your referral code or link with friends' },
            { step: '2', text: 'Friend signs up using your referral code' },
            { step: '3', text: 'You get ₹50 AX Coins instantly in your wallet!' },
          ].map(s => (
            <div key={s.step} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#2563EB,#8B5CF6)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>{s.step}</div>
              <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.5, paddingTop: 6 }}>{s.text}</p>
            </div>
          ))}
        </div>

        {/* Referral history */}
        {stats?.referrals?.length > 0 && (
          <>
            <div className="section-header" style={{ padding: '20px 0 10px' }}>
              <span className="section-title">Referral History</span>
            </div>
            <div className="card">
              {stats.referrals.map((r, i) => (
                <div key={i} className="tx-item">
                  <div className="tx-icon" style={{ background: '#EDE9FE', color: '#5B21B6' }}>👤</div>
                  <div className="tx-info">
                    <div className="tx-desc">{r.phone}</div>
                    <div className="tx-date">{new Date(r.date).toLocaleDateString('en-IN')}</div>
                  </div>
                  <div className="tx-amount credit">+₹{r.bonus}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
