import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../config/api';
import toast from 'react-hot-toast';

const PRESETS = [100, 200, 500, 1000, 2000, 5000];

const loadRazorpayScript = () =>
  new Promise(resolve => {
    if (document.getElementById('rzp-script')) return resolve(true);
    const script = document.createElement('script');
    script.id = 'rzp-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function AddMoneyPage() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentState, setPaymentState] = useState(null); // null | 'success' | 'failed'
  const [paymentResult, setPaymentResult] = useState(null);
  const { user, fetchMe } = useAuth();
  const navigate = useNavigate();

  const bonus = amount >= 100 ? Math.floor(amount * 0.04) : 0;
  const total = parseFloat(amount || 0) + bonus;

  const handleAddMoney = async () => {
    const amt = parseInt(amount);
    if (!amt || amt < 10) { toast.error('Minimum amount is ₹10'); return; }
    if (amt > 100000) { toast.error('Maximum amount is ₹1,00,000'); return; }

    setLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) { toast.error('Payment gateway failed to load. Check your connection.'); setLoading(false); return; }

      // Create order from backend
      const orderRes = await API.post('/payment/create-order', { amount: amt });
      const { order, key } = orderRes.data;

      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: 'AX Wallet',
        description: `Add ₹${amt} to AX Wallet`,
        order_id: order.id,
        image: '💎',
        prefill: {
          contact: user?.phone
        },
        theme: { color: '#2563EB' },
        handler: async (response) => {
          try {
            const verifyRes = await API.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            setPaymentResult(verifyRes.data);
            setPaymentState('success');
            fetchMe();
          } catch (err) {
            setPaymentState('failed');
            toast.error('Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => { setLoading(false); }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => { setPaymentState('failed'); setLoading(false); });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not initiate payment');
      setLoading(false);
    }
  };

  // ── Success Screen ────────────────────────────────────────────────────────
  if (paymentState === 'success') {
    return (
      <div className="page" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', minHeight: '80vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 80, marginBottom: 20, animation: 'bounce 0.5s ease' }}>✅</div>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 26, marginBottom: 8, color: 'var(--success)' }}>Payment Successful!</h2>
          <p style={{ color: 'var(--text2)', fontSize: 15, marginBottom: 28 }}>Your AX Wallet has been credited</p>

          <div className="card" style={{ width: '100%', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ color: 'var(--text2)' }}>Amount Added</span>
              <span style={{ fontWeight: 700 }}>₹{paymentResult?.amountAdded}</span>
            </div>
            {paymentResult?.bonusAdded > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: 'var(--success)' }}>
                <span>🎁 4% Bonus</span>
                <span style={{ fontWeight: 700 }}>+₹{paymentResult.bonusAdded}</span>
              </div>
            )}
            <div style={{ borderTop: '2px solid var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700 }}>New Balance</span>
              <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, color: 'var(--primary)', fontSize: 18 }}>₹{paymentResult?.newBalance?.toLocaleString()}</span>
            </div>
          </div>

          <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ── Failed Screen ─────────────────────────────────────────────────────────
  if (paymentState === 'failed') {
    return (
      <div className="page" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', minHeight: '80vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 80, marginBottom: 20 }}>❌</div>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 26, marginBottom: 8, color: 'var(--danger)' }}>Payment Failed</h2>
          <p style={{ color: 'var(--text2)', marginBottom: 28 }}>Don't worry — no money was deducted</p>
          <button className="btn btn-primary" onClick={() => setPaymentState(null)}>Try Again</button>
          <button className="btn btn-ghost" style={{ marginTop: 10 }} onClick={() => navigate('/dashboard')}>Back to Home</button>
        </div>
      </div>
    );
  }

  // ── Main Screen ───────────────────────────────────────────────────────────
  return (
    <div className="page">
      <div className="header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>←</button>
        <span className="header-title">Add Money</span>
        <div />
      </div>

      <div style={{ padding: '20px 16px' }}>
        {/* Current Balance */}
        <div style={{ background: 'linear-gradient(135deg,#1e40af,#7c3aed)', borderRadius: 'var(--radius)', padding: '16px 20px', color: 'white', marginBottom: 20 }}>
          <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>CURRENT BALANCE</div>
          <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 28 }}>₹{(user?.balance || 0).toLocaleString()}</div>
        </div>

        {/* Amount Input */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>Enter Amount (₹)</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', fontSize: 20, fontWeight: 700, color: 'var(--text2)' }}>₹</span>
              <input
                type="number"
                placeholder="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                min={10} max={100000}
                style={{ paddingLeft: 36, fontSize: 24, fontFamily: 'Syne,sans-serif', fontWeight: 800 }}
              />
            </div>
          </div>

          {/* Bonus preview */}
          {bonus > 0 && (
            <div style={{ marginTop: 12, background: '#D1FAE5', borderRadius: 10, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>🎁</span>
              <span style={{ fontSize: 13, color: '#065F46', fontWeight: 600 }}>
                You get <strong>₹{bonus} bonus</strong>! Total: ₹{total}
              </span>
            </div>
          )}

          {amount >= 10 && amount < 100 && (
            <div style={{ marginTop: 12, background: '#FEF3C7', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#92400E' }}>
              💡 Add ₹{100 - amount} more to get 4% bonus!
            </div>
          )}
        </div>

        {/* Preset amounts */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
          {PRESETS.map(p => (
            <button
              key={p}
              onClick={() => setAmount(p.toString())}
              style={{
                padding: '12px 8px',
                border: `2px solid ${amount == p ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: 10,
                background: amount == p ? 'var(--bg2)' : 'white',
                color: amount == p ? 'var(--primary)' : 'var(--text)',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                fontFamily: 'Syne,sans-serif',
                transition: 'all 0.15s'
              }}
            >
              ₹{p.toLocaleString()}
            </button>
          ))}
        </div>

        {/* Payment methods info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', marginBottom: 12 }}>ACCEPTED PAYMENT METHODS</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {['UPI', 'Debit Card', 'Credit Card', 'Net Banking', 'Wallet'].map(m => (
              <span key={m} className="badge badge-info">{m}</span>
            ))}
          </div>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleAddMoney}
          disabled={loading || !amount || amount < 10}
          style={{ fontSize: 17, padding: '16px' }}
        >
          {loading ? '⏳ Processing...' : `Pay ₹${amount || 0} Securely 🔒`}
        </button>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text3)', marginTop: 12 }}>
          🔒 Secured by Razorpay • 256-bit SSL Encrypted
        </p>
      </div>
    </div>
  );
}
