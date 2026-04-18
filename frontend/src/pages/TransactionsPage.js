import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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

const CATEGORY_LABELS = {
  add_money: 'Add Money',
  bonus_4pct: '4% Bonus',
  referral_bonus: 'Referral Bonus',
  admin_credit: 'Admin Credit',
  admin_debit: 'Admin Debit',
  withdrawal: 'Withdrawal',
};

const FILTERS = ['All', 'Add Money', 'Bonus', 'Referral'];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();

  useEffect(() => { fetchTransactions(1, true); }, []);

  const fetchTransactions = async (p = 1, reset = false) => {
    setLoading(true);
    try {
      const res = await API.get(`/wallet/transactions?page=${p}&limit=20`);
      const newTx = res.data.transactions;
      setTransactions(prev => reset ? newTx : [...prev, ...newTx]);
      setHasMore(p < res.data.pagination.pages);
      setPage(p);
    } catch { toast.error('Could not load transactions'); }
    finally { setLoading(false); }
  };

  const filtered = transactions.filter(tx => {
    if (filter === 'All') return true;
    if (filter === 'Add Money') return tx.category === 'add_money';
    if (filter === 'Bonus') return tx.category === 'bonus_4pct';
    if (filter === 'Referral') return tx.category === 'referral_bonus';
    return true;
  });

  const credits = transactions.filter(t => t.type !== 'debit').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="page">
      <div className="header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>←</button>
        <span className="header-title">Transactions</span>
        <div />
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: '16px 16px 0' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22, color: 'var(--success)' }}>
            ₹{credits.toLocaleString()}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4, fontWeight: 600 }}>TOTAL CREDITED</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22, color: 'var(--primary)' }}>
            {transactions.length}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4, fontWeight: 600 }}>TRANSACTIONS</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, padding: '16px 16px 0', overflowX: 'auto' }}>
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '8px 16px',
              border: `2px solid ${filter === f ? 'var(--primary)' : 'var(--border)'}`,
              borderRadius: 100,
              background: filter === f ? 'var(--primary)' : 'white',
              color: filter === f ? 'white' : 'var(--text2)',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'DM Sans,sans-serif',
              transition: 'all 0.15s'
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      <div style={{ margin: '16px 16px 0' }} className="card">
        {loading && transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 30 }}><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <p style={{ color: 'var(--text3)' }}>No transactions found</p>
          </div>
        ) : (
          filtered.map(tx => {
            const info = TX_ICONS[tx.category] || { icon: '💰', bg: '#F1F5F9', color: '#475569' };
            const isCredit = ['credit', 'bonus', 'referral'].includes(tx.type);
            return (
              <div className="tx-item" key={tx._id}>
                <div className="tx-icon" style={{ background: info.bg, color: info.color }}>{info.icon}</div>
                <div className="tx-info">
                  <div className="tx-desc">{tx.description || CATEGORY_LABELS[tx.category]}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
                    <span className="tx-date">{format(new Date(tx.createdAt), 'dd MMM yyyy, hh:mm a')}</span>
                    <span className={`badge ${tx.status === 'success' ? 'badge-success' : tx.status === 'failed' ? 'badge-danger' : 'badge-warning'}`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
                <div className={`tx-amount ${isCredit ? 'credit' : 'debit'}`}>
                  {isCredit ? '+' : '-'}₹{tx.amount}
                </div>
              </div>
            );
          })
        )}
        {hasMore && !loading && (
          <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={() => fetchTransactions(page + 1)}>
            Load More
          </button>
        )}
        {loading && transactions.length > 0 && (
          <div style={{ textAlign: 'center', padding: 16 }}><div className="spinner" style={{ width: 24, height: 24, borderWidth: 2 }} /></div>
        )}
      </div>
    </div>
  );
}
