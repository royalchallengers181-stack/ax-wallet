import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../config/api';
import toast from 'react-hot-toast';

const FAQS = [
  { q: 'How long does it take to credit my wallet?', a: 'Wallet credits are instant after successful payment.' },
  { q: 'When do I get the 4% bonus?', a: 'The 4% bonus is credited immediately when you add ₹100 or more.' },
  { q: 'How does the referral bonus work?', a: 'You earn ₹50 instantly when a friend registers using your referral code.' },
  { q: 'Is my money safe in AX Wallet?', a: 'Yes! All payments are secured by Razorpay with 256-bit SSL encryption.' },
];

export default function SupportPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const whatsappNumber = process.env.REACT_APP_WHATSAPP_NUMBER || '919876543210';

  const handleSubmit = async () => {
    if (!name.trim()) { toast.error('Please enter your name'); return; }
    if (!message.trim() || message.length < 10) { toast.error('Please describe your issue (min 10 chars)'); return; }
    setLoading(true);
    try {
      await API.post('/support', { name, message, phone: user?.phone });
      setSubmitted(true);
      toast.success('Support request submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit. Try WhatsApp.');
    } finally { setLoading(false); }
  };

  return (
    <div className="page">
      <div className="header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>←</button>
        <span className="header-title">Support</span>
        <div />
      </div>

      <div style={{ padding: '20px 16px' }}>
        {/* Contact options */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <a
            href={`https://wa.me/${whatsappNumber}?text=Hi!%20I%20need%20help%20with%20AX%20Wallet.`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
          >
            <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>💬</div>
              <div style={{ fontWeight: 700, color: '#25D366', fontSize: 14 }}>WhatsApp</div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Instant support</div>
            </div>
          </a>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📧</div>
            <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 14 }}>Email</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>support@axwallet.in</div>
          </div>
        </div>

        {/* FAQ */}
        <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 17, marginBottom: 12 }}>
          Frequently Asked Questions
        </div>
        <div className="card" style={{ marginBottom: 20 }}>
          {FAQS.map((faq, i) => (
            <div key={i} style={{ borderBottom: i < FAQS.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'DM Sans,sans-serif' }}
              >
                <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', paddingRight: 12 }}>{faq.q}</span>
                <span style={{ color: 'var(--text3)', fontSize: 18, flexShrink: 0 }}>{openFaq === i ? '▲' : '▼'}</span>
              </button>
              {openFaq === i && (
                <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, paddingBottom: 14 }}>{faq.a}</p>
              )}
            </div>
          ))}
        </div>

        {/* Contact Form */}
        <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 17, marginBottom: 12 }}>
          Send a Message
        </div>

        {submitted ? (
          <div className="card" style={{ textAlign: 'center', padding: 30 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, marginBottom: 8 }}>Request Submitted!</h3>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>Our team will contact you within 24 hours.</p>
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        ) : (
          <div className="card">
            <div className="input-group">
              <label>Your Name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
            </div>
            <div className="input-group">
              <label>Message / Issue</label>
              <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Describe your issue in detail..." />
            </div>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? '⏳ Submitting...' : '📩 Submit Request'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
