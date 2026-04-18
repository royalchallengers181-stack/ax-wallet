import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../config/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const TX_ICONS = {
  add_money: { icon: '💳', bg: '#DBEAFE', color: '#1D4ED8' },
  bonus_4pct: { icon: '🎁', bg: '#D1FAE5', color: '#065F46' },
  referral_bonus: { icon: '👥', bg: '#EDE9FE', color: '#5B21B6' },
  admin_credit: { icon: '⚡', bg: '#FEF3C7', color: '#92400E' },
  admin_debit: { icon: '📤', bg: '#FEE2E2', color: '#991B1B' },
  withdrawal: { icon: '📤', bg: '#FEE2E2', color: '#991B1B' },
};

export default function DashboardPage() {
  const { user, fetchMe } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(true);

  useEffect(() => {
    fetchMe();
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await API.get('/wallet/transactions?limit=5');
      setTransactions(res.data.transactions);
    } catch { toast.error('Could not load transactions'); }
    finally { setLoadingTx(false); }
  };

  const quickActions = [
    { icon: '➕', label: 'Add Money', bg: '#DBEAFE', color: '#1D4ED8', onClick: () => navigate('/add-money') },
    { icon: '👥', label: 'Refer', bg: '#EDE9FE', color: '#5B21B6', onClick: () => navigate('/referral') },
    { icon: '📋', label: 'History', bg: '#D1FAE5', color: '#065F46', onClick: () => navigate('/transactions') },
    { icon: '🎧', label: 'Support', bg: '#FEF3C7', color: '#92400E', onClick: () => navigate('/support') },
  ];

  const displayName = user?.name || user?.phone?.slice(-4) ? `User ${user?.phone?.slice(-4)}` : 'User';
  const initial = user?.name?.[0]?.toUpperCase() || '?';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page">
      {/* Header */}
      <div style={{ padding: '20px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 500 }}>{greeting} 👋</p>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 20, marginTop: 2 }}>
            {user?.name || 'Welcome!'}
          </h2>
        </div>
        <button
          onClick={() => navigate('/profile')}
          style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#2563EB,#8B5CF6)', border: 'none', color: 'white', fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 18, cursor: 'pointer' }}
        >
          {initial}
        </button>
      </div>

      {/* Balance Card */}
      <div className="balance-card">
        <div className="balance-label">AX Coins Balance</div>
        <div className="balance-amount">₹{(user?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div className="balance-coins">≈ {(user?.balance || 0).toLocaleString()} AX Coins • 1 AX = ₹1</div>
        <div className="balance-actions">
          <button className="balance-btn" onClick={() => navigate('/add-money')}>
            ➕ Add Money
          </button>
          <button className="balance-btn" onClick={() => navigate('/referral')}>
            🎁 Earn Free
          </button>
        </div>
      </div>

      {/* Bonus Banner */}
      <div style={{ margin: '16px 16px 0', background: 'linear-gradient(135deg,#059669,#0D9488)', borderRadius: 'var(--radius)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 28 }}>🚀</span>
        <div>
          <div style={{ color: 'white', fontWeight: 700, fontSize: 14 }}>4% Bonus on every recharge!</div>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 }}>Add ₹100+ and get instant bonus AX Coins</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        {quickActions.map(a => (
          <button key={a.label} className="action-item" onClick={a.onClick}>
            <div className="action-icon" style={{ background: a.bg, color: a.color }}>
              {a.icon}
            </div>
            <span className="action-label">{a.label}</span>
          </button>
        ))}
      </div>

      {/* Recent Transactions */}
      <div className="section-header">
        <span className="section-title">Recent Transactions</span>
        <button className="section-link" onClick={() => navigate('/transactions')}>See all</button>
      </div>

      <div style={{ margin: '0 16px' }} className="card">
        {loadingTx ? (
          <div style={{ textAlign: 'center', padding: 20 }}><div className="spinner" /></div>
        ) : transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 30 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💸</div>
            <p style={{ color: 'var(--text3)', fontSize: 14 }}>No transactions yet</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/add-money')}>
              Add Money Now
            </button>
          </div>
        ) : (
          transactions.map(tx => {
            const info = TX_ICONS[tx.category] || { icon: '💰', bg: '#F1F5F9', color: '#475569' };
            const isCredit = ['credit', 'bonus', 'referral'].includes(tx.type);
            return (
              <div className="tx-item" key={tx._id}>
                <div className="tx-icon" style={{ background: info.bg, color: info.color }}>{info.icon}</div>
                <div className="tx-info">
                  <div className="tx-desc">{tx.description}</div>
                  <div className="tx-date">{format(new Date(tx.createdAt), 'dd MMM yyyy, hh:mm a')}</div>
                </div>
                <div className={`tx-amount ${isCredit ? 'credit' : 'debit'}`}>
                  {isCredit ? '+' : '-'}₹{tx.amount}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Total Earned */}
      {user?.totalEarned > 0 && (
        <div style={{ margin: '16px 16px 0', background: 'var(--bg2)', borderRadius: 'var(--radius)', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, color: 'var(--text2)', fontWeight: 600 }}>💰 Total Earned</span>
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, color: 'var(--success)', fontSize: 18 }}>₹{user.totalEarned.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
}
