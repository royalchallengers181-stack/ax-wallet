import React, { useState, useEffect } from 'react';
import API from '../config/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const TABS = ['Dashboard', 'Users', 'Transactions', 'Support'];

export default function AdminPage() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('ax_admin_token'));
  const [secretKey, setSecretKey] = useState('');
  const [tab, setTab] = useState('Dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [creditModal, setCreditModal] = useState(null);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditType, setCreditType] = useState('credit');

  const adminAPI = () => {
    const token = localStorage.getItem('ax_admin_token');
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const adminLogin = async () => {
    try {
      const res = await API.post('/admin/login', { secretKey });
      localStorage.setItem('ax_admin_token', res.data.token);
      localStorage.setItem('ax_token', res.data.token);
      setAuthed(true);
      toast.success('Admin logged in');
    } catch { toast.error('Invalid admin key'); }
  };

  useEffect(() => {
    if (!authed) return;
    if (tab === 'Dashboard') fetchStats();
    if (tab === 'Users') fetchUsers();
    if (tab === 'Transactions') fetchTransactions();
    if (tab === 'Support') fetchTickets();
  }, [tab, authed]);

  const fetchStats = async () => {
    setLoading(true);
    try { const r = await API.get('/admin/stats', adminAPI()); setStats(r.data.stats); }
    catch { toast.error('Could not load stats'); } finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try { const r = await API.get(`/admin/users?search=${search}`, adminAPI()); setUsers(r.data.users); }
    catch { toast.error('Could not load users'); } finally { setLoading(false); }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try { const r = await API.get('/admin/transactions', adminAPI()); setTransactions(r.data.transactions); }
    catch { toast.error('Could not load transactions'); } finally { setLoading(false); }
  };

  const fetchTickets = async () => {
    setLoading(true);
    try { const r = await API.get('/admin/support', adminAPI()); setTickets(r.data.tickets); }
    catch { toast.error('Could not load tickets'); } finally { setLoading(false); }
  };

  const toggleBlock = async (userId, isBlocked) => {
    try {
      await API.put(`/admin/users/${userId}/block`, {}, adminAPI());
      toast.success(isBlocked ? 'User unblocked' : 'User blocked');
      fetchUsers();
    } catch { toast.error('Action failed'); }
  };

  const handleCredit = async () => {
    if (!creditAmount) { toast.error('Enter amount'); return; }
    try {
      await API.post(`/admin/users/${creditModal._id}/credit`, { amount: creditAmount, type: creditType, description: `Admin ${creditType}` }, adminAPI());
      toast.success(`₹${creditAmount} ${creditType}ed to ${creditModal.phone}`);
      setCreditModal(null); setCreditAmount('');
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const updateTicket = async (id, status) => {
    try {
      await API.put(`/admin/support/${id}`, { status }, adminAPI());
      toast.success('Ticket updated');
      fetchTickets();
    } catch { toast.error('Failed'); }
  };

  if (!authed) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24, background: 'var(--bg)' }}>
        <div style={{ background: 'linear-gradient(135deg,#1e40af,#7c3aed)', borderRadius: 20, padding: '24px 24px 20px', textAlign: 'center', marginBottom: 24, color: 'white' }}>
          <div style={{ fontSize: 40 }}>🛡️</div>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22, marginTop: 8 }}>Admin Panel</h2>
          <p style={{ opacity: 0.8, fontSize: 13, marginTop: 4 }}>AX Wallet Administration</p>
        </div>
        <div className="card" style={{ width: '100%', maxWidth: 400 }}>
          <div className="input-group">
            <label>Admin Secret Key</label>
            <input type="password" placeholder="Enter admin key" value={secretKey} onChange={e => setSecretKey(e.target.value)} onKeyDown={e => e.key === 'Enter' && adminLogin()} />
          </div>
          <button className="btn btn-primary" onClick={adminLogin}>🔐 Login as Admin</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 0 60px', fontFamily: 'DM Sans,sans-serif' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg,#1e40af,#7c3aed)', padding: '20px 24px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22 }}>🛡️ AX Wallet Admin</h1>
          <p style={{ fontSize: 13, opacity: 0.8, marginTop: 2 }}>Administration Dashboard</p>
        </div>
        <button onClick={() => { localStorage.removeItem('ax_admin_token'); setAuthed(false); }} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', padding: '8px 14px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Logout</button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', background: 'white', borderBottom: '2px solid var(--border)', overflow: 'auto' }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '14px 20px', border: 'none', background: 'none', cursor: 'pointer',
            fontWeight: 700, fontSize: 14, fontFamily: 'DM Sans,sans-serif',
            color: tab === t ? 'var(--primary)' : 'var(--text3)',
            borderBottom: tab === t ? '3px solid var(--primary)' : '3px solid transparent',
            marginBottom: -2, whiteSpace: 'nowrap'
          }}>{t}</button>
        ))}
      </div>

      <div style={{ padding: 20 }}>
        {/* DASHBOARD TAB */}
        {tab === 'Dashboard' && stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: '#2563EB' },
              { label: 'Total Transactions', value: stats.totalTransactions, icon: '💳', color: '#8B5CF6' },
              { label: 'Revenue (INR)', value: `₹${stats.totalRevenue?.toLocaleString()}`, icon: '💰', color: '#059669' },
              { label: 'Active Users', value: stats.activeUsers, icon: '✅', color: '#D97706' },
            ].map(s => (
              <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 24, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4, fontWeight: 600, textTransform: 'uppercase' }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* USERS TAB */}
        {tab === 'Users' && (
          <>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <input className="input-group input" placeholder="Search by phone..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, padding: '10px 14px', border: '2px solid var(--border)', borderRadius: 10, fontFamily: 'DM Sans,sans-serif', outline: 'none' }} />
              <button className="btn btn-primary" style={{ width: 'auto', padding: '10px 16px' }} onClick={fetchUsers}>Search</button>
            </div>
            <div className="card" style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Phone</th><th>Name</th><th>Balance</th><th>Refs</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 600 }}>{u.phone}</td>
                      <td>{u.name || '—'}</td>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>₹{u.balance?.toLocaleString()}</td>
                      <td>{u.referralCount}</td>
                      <td><span className={`badge ${u.isBlocked ? 'badge-danger' : 'badge-success'}`}>{u.isBlocked ? 'Blocked' : 'Active'}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => { setCreditModal(u); setCreditType('credit'); }} style={{ background: '#D1FAE5', color: '#065F46', border: 'none', padding: '5px 10px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}>💰 Credit</button>
                          <button onClick={() => toggleBlock(u._id, u.isBlocked)} style={{ background: u.isBlocked ? '#D1FAE5' : '#FEE2E2', color: u.isBlocked ? '#065F46' : '#991B1B', border: 'none', padding: '5px 10px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}>
                            {u.isBlocked ? '✅ Unblock' : '🚫 Block'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 30, color: 'var(--text3)' }}>No users found</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* TRANSACTIONS TAB */}
        {tab === 'Transactions' && (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr><th>User</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx._id}>
                    <td>{tx.user?.phone || '—'}</td>
                    <td><span className="badge badge-info">{tx.category}</span></td>
                    <td style={{ fontWeight: 700, color: ['credit','bonus','referral'].includes(tx.type) ? 'var(--success)' : 'var(--danger)' }}>
                      {['credit','bonus','referral'].includes(tx.type) ? '+' : '-'}₹{tx.amount}
                    </td>
                    <td><span className={`badge ${tx.status === 'success' ? 'badge-success' : tx.status === 'failed' ? 'badge-danger' : 'badge-warning'}`}>{tx.status}</span></td>
                    <td style={{ fontSize: 12 }}>{format(new Date(tx.createdAt), 'dd MMM yy, HH:mm')}</td>
                  </tr>
                ))}
                {transactions.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 30, color: 'var(--text3)' }}>No transactions</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {/* SUPPORT TAB */}
        {tab === 'Support' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {tickets.map(t => (
              <div key={t._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <span style={{ fontWeight: 700 }}>{t.name}</span>
                    <span style={{ color: 'var(--text3)', fontSize: 12, marginLeft: 10 }}>{t.phone}</span>
                  </div>
                  <span className={`badge ${t.status === 'resolved' ? 'badge-success' : t.status === 'open' ? 'badge-warning' : 'badge-info'}`}>{t.status}</span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 12 }}>{t.message}</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['open','in_progress','resolved','closed'].map(s => (
                    <button key={s} onClick={() => updateTicket(t._id, s)} style={{
                      padding: '5px 10px', borderRadius: 6, border: '1px solid var(--border)',
                      background: t.status === s ? 'var(--primary)' : 'white',
                      color: t.status === s ? 'white' : 'var(--text2)',
                      cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: 'DM Sans,sans-serif'
                    }}>{s}</button>
                  ))}
                </div>
              </div>
            ))}
            {tickets.length === 0 && <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>No support tickets</div>}
          </div>
        )}
      </div>

      {/* Credit/Debit Modal */}
      {creditModal && (
        <div className="modal-overlay" onClick={() => setCreditModal(null)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-title">Adjust Balance — {creditModal.phone}</div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              {['credit', 'debit'].map(t => (
                <button key={t} onClick={() => setCreditType(t)} style={{ flex: 1, padding: '10px', border: `2px solid ${creditType === t ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 10, background: creditType === t ? 'var(--bg2)' : 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', color: creditType === t ? 'var(--primary)' : 'var(--text2)', textTransform: 'capitalize' }}>{t}</button>
              ))}
            </div>
            <div className="input-group">
              <label>Amount (₹)</label>
              <input type="number" placeholder="Enter amount" value={creditAmount} onChange={e => setCreditAmount(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={handleCredit}>Confirm {creditType}</button>
          </div>
        </div>
      )}
    </div>
  );
}
