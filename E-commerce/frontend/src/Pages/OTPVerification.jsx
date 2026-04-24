import React, { useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../Context/AuthContext';
import './CSS/OTPVerification.css';

const OTPVerification = () => {
  const { verifyOtp, resendOtp, currentUser, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [feedback, setFeedback] = useState(null);
  const [cooldown, setCooldown] = useState(0);
  const inputRefs = useRef([]);

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser) navigate('/');
  }, [currentUser, navigate]);

  // Guard: if no email, go back to login
  useEffect(() => {
    if (!email) navigate('/login');
  }, [email, navigate]);

  // Cooldown timer for resend
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // digits only
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setFeedback(null);
    const otpString = otp.join('');
    if (otpString.length < 6) {
      setFeedback({ type: 'error', message: 'Please enter all 6 digits.' });
      return;
    }
    const result = await verifyOtp({ email, otp: otpString });
    if (result.ok) {
      setFeedback({ type: 'success', message: result.message });
    } else {
      setFeedback({ type: 'error', message: result.message });
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = async () => {
    setFeedback(null);
    const result = await resendOtp(email);
    if (result.ok) {
      setFeedback({ type: 'success', message: result.message });
      setCooldown(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } else {
      setFeedback({ type: 'error', message: result.message });
    }
  };

  return (
    <div className="otp-page">
      <div className="otp-card">
        {/* Icon */}
        <div className="otp-icon">📧</div>

        <h1>Check Your Email</h1>
        <p className="otp-subtitle">
          We sent a <strong>6-digit verification code</strong> to
        </p>
        <p className="otp-email">{email}</p>

        <form onSubmit={handleVerify}>
          <div className="otp-inputs" onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputRefs.current[i] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`otp-input ${digit ? 'filled' : ''}`}
                autoFocus={i === 0}
              />
            ))}
          </div>

          <button type="submit" className="otp-verify-btn" disabled={loading}>
            {loading ? '⏳ Verifying...' : '✓ Verify Email'}
          </button>
        </form>

        {feedback && (
          <p className={`otp-feedback ${feedback.type}`}>{feedback.message}</p>
        )}

        <div className="otp-resend">
          <p>Didn't receive the code?</p>
          <button
            type="button"
            onClick={handleResend}
            disabled={loading || cooldown > 0}
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
          </button>
        </div>

        <button
          type="button"
          className="otp-back"
          onClick={() => navigate('/login')}
        >
          ← Back to Login
        </button>
      </div>
    </div>
  );
};

export default OTPVerification;
