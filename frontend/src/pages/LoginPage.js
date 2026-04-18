import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import API from '../config/api';
import toast from 'react-hot-toast';

const STEPS = { PHONE: 'phone', OTP: 'otp', NAME: 'name' };

export default function LoginPage() {
  const [step, setStep] = useState(STEPS.PHONE);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [timer, setTimer] = useState(0);
  const recaptchaRef = useRef(null);
  const otpRefs = useRef([]);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const referralCode = searchParams.get('ref') || '';

  useEffect(() => {
    let interval;
    if (timer > 0) interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const setupRecaptcha = () => {
    if (!recaptchaRef.current) {
      recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {}
      });
    }
    return recaptchaRef.current;
  };

  const sendOTP = async () => {
    const cleaned = phone.replace(/\s/g, '');
    if (!/^\+?[1-9]\d{9,13}$/.test(cleaned)) {
      toast.error('Enter a valid phone number with country code (e.g. +91XXXXXXXXXX)');
      return;
    }
    setLoading(true);
    try {
      const verifier = setupRecaptcha();
      const fullPhone = cleaned.startsWith('+') ? cleaned : '+91' + cleaned;
      const result = await signInWithPhoneNumber(auth, fullPhone, verifier);
      setConfirmationResult(result);
      setStep(STEPS.OTP);
      setTimer(30);
      toast.success('OTP sent to ' + fullPhone);
    } catch (err) {
      toast.error(err.message || 'Failed to send OTP');
      recaptchaRef.current = null;
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    const otpString = otp.join('');
    if (otpString.length < 6) { toast.error('Enter 6-digit OTP'); return; }
    setLoading(true);
    try {
      const credential = await confirmationResult.confirm(otpString);
      const idToken = await credential.user.getIdToken();

      const res = await API.post('/auth/verify-otp', {
        idToken,
        referralCode,
        name
      });

      if (res.data.isNewUser) {
        setIsNewUser(true);
        setStep(STEPS.NAME);
        login(res.data.token, res.data.user);
      } else {
        login(res.data.token, res.data.user);
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const saveName = async () => {
    if (!name.trim() || name.trim().length < 2) { toast.error('Enter your name'); return; }
    setLoading(true);
    try {
      const res = await API.put('/auth/profile', { name });
      toast.success('Welcome to AX Wallet! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Could not save name');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="app-shell" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100vh', padding: '0 24px' }}>
      <div id="recaptcha-container" />

      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{
          width: 72, height: 72, borderRadius: 22,
          background: 'linear-gradient(135deg, #2563EB, #8B5CF6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
          boxShadow: '0 8px 32px rgba(37,99,235,0.3)'
        }}>
          <span style={{ fontSize: 32 }}>💎</span>
        </div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 32, background: 'linear-gradient(135deg,#2563EB,#8B5CF6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          AX Wallet
        </h1>
        <p style={{ color: 'var(--text2)', marginTop: 6, fontSize: 14 }}>India's smartest digital wallet</p>
      </div>

      {/* Step: Phone */}
      {step === STEPS.PHONE && (
        <div className="card">
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 22, marginBottom: 6 }}>Welcome!</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>Enter your mobile number to continue</p>
          <div className="input-group">
            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="+91 XXXXX XXXXX"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendOTP()}
              autoFocus
            />
          </div>
          {referralCode && (
            <div style={{ background: 'var(--bg2)', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>
              🎁 Referral code applied: <strong>{referralCode}</strong>
            </div>
          )}
          <button className="btn btn-primary" onClick={sendOTP} disabled={loading}>
            {loading ? '⏳ Sending OTP...' : 'Send OTP →'}
          </button>
          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text3)', marginTop: 16 }}>
            By continuing, you agree to our Terms & Privacy Policy
          </p>
        </div>
      )}

      {/* Step: OTP */}
      {step === STEPS.OTP && (
        <div className="card">
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 22, marginBottom: 6 }}>Verify OTP</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 4 }}>6-digit code sent to</p>
          <p style={{ color: 'var(--primary)', fontWeight: 700, marginBottom: 20 }}>{phone}</p>
          <div className="otp-inputs">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={el => otpRefs.current[i] = el}
                className="otp-input"
                type="tel"
                maxLength={1}
                value={digit}
                onChange={e => handleOtpChange(i, e.target.value)}
                onKeyDown={e => handleOtpKeyDown(i, e)}
              />
            ))}
          </div>
          <button className="btn btn-primary" onClick={verifyOTP} disabled={loading}>
            {loading ? '⏳ Verifying...' : 'Verify & Continue'}
          </button>
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            {timer > 0 ? (
              <span style={{ color: 'var(--text3)', fontSize: 13 }}>Resend OTP in {timer}s</span>
            ) : (
              <button className="section-link" onClick={() => { setStep(STEPS.PHONE); setOtp(['','','','','','']); }} style={{ fontSize: 13 }}>
                ← Change number / Resend
              </button>
            )}
          </div>
        </div>
      )}

      {/* Step: Name (new users) */}
      {step === STEPS.NAME && (
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🎉</div>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 22, marginBottom: 6 }}>You're almost in!</h2>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>What should we call you?</p>
          </div>
          <div className="input-group">
            <label>Your Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveName()}
              autoFocus
            />
          </div>
          <button className="btn btn-primary" onClick={saveName} disabled={loading}>
            {loading ? '⏳ Saving...' : 'Enter AX Wallet →'}
          </button>
        </div>
      )}
    </div>
  );
}
