import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CSS/LoginSignup.css';
import { AuthContext } from '../Context/AuthContext';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
const showGoogleLogin = GOOGLE_CLIENT_ID.length > 0 && !GOOGLE_CLIENT_ID.startsWith('YOUR_');

const LoginSignup = () => {
  const { register, login, googleAuth, currentUser, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [mode, setMode] = useState('signup'); // 'signup' | 'login'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (currentUser) {
      const t = setTimeout(() => navigate('/'), 1000);
      return () => clearTimeout(t);
    }
  }, [currentUser, navigate]);

  const handleSwitch = (nextMode) => {
    setMode(nextMode);
    setFeedback(null);
    setForm({ name: '', email: '', password: '' });
  };


  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (mode === 'signup') {
      const result = await register(form);
      if (result.ok) {
        navigate('/verify-otp', { state: { email: form.email.trim().toLowerCase() } });
      } else {
        setFeedback({ type: 'error', message: result.message });
      }
    } else {
      const result = await login({ email: form.email, password: form.password });
      if (result.ok) {
        setFeedback({ type: 'success', message: result.message || 'Welcome back! Redirecting...' });
      } else {
        setFeedback({ type: 'error', message: result.message });
      }
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setFeedback(null);
    const result = await googleAuth(credentialResponse.credential);
    if (result.ok) {
      setFeedback({ type: 'success', message: result.message || 'Signed in with Google!' });
    } else {
      setFeedback({ type: 'error', message: result.message });
    }
  };

  const handleGoogleError = () => {
    setFeedback({ type: 'error', message: 'Google sign-in failed. Please try again.' });
  };

  return (
    <div className="loginsignup">
      <div className="loginsignup-container">

        {/* Toggle */}
        <div className="auth-toggle">
          <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => handleSwitch('signup')}>
            Sign Up
          </button>
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => handleSwitch('login')}>
            Login
          </button>
        </div>

        <h1>{mode === 'signup' ? 'Create an Account' : 'Welcome Back'}</h1>
        <p className="auth-subtitle">
          {mode === 'signup' ? 'Join ShopNow and start shopping today.' : 'Sign in to continue to ShopNow.'}
        </p>

        {/* Google Sign-In Button — only shown when a real Google Client ID is configured */}
        {showGoogleLogin && (() => {
          const { GoogleLogin } = require('@react-oauth/google');
          return (
            <div className="google-signin-wrapper">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                width="100%"
                text={mode === 'signup' ? 'signup_with' : 'signin_with'}
                shape="rectangular"
                theme="outline"
                size="large"
              />
            </div>
          );
        })()}

        <div className="auth-divider"><span>or continue with email</span></div>

        {/* Email/Password Form */}
        <form className="loginsignup-fields" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <input
              type="text"
              name="name"
              placeholder="Your name"
              value={form.name}
              onChange={handleChange}
              required
              autoComplete="name"
            />
          )}
          <input
            type="email"
            name="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
            required
            autoComplete="email"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={6}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />

          {mode === 'signup' && (
            <div className="loginsignup-agree">
              <input type="checkbox" id="agree-terms" required />
              <label htmlFor="agree-terms">
                I agree to the <span>Terms of Use</span> &amp; <span>Privacy Policy</span>
              </label>
            </div>
          )}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? (
              <span className="btn-spinner">⏳ Please wait...</span>
            ) : mode === 'signup' ? (
              'Create Account & Verify Email'
            ) : (
              'Login'
            )}
          </button>
        </form>

        {/* Feedback */}
        {feedback && (
          <p className={`auth-alert ${feedback.type}`}>{feedback.message}</p>
        )}

        {/* Switch mode hint */}
        <p className="auth-switch-hint">
          {mode === 'signup' ? (
            <>Already have an account? <button type="button" onClick={() => handleSwitch('login')}>Login</button></>
          ) : (
            <>Don't have an account? <button type="button" onClick={() => handleSwitch('signup')}>Sign Up</button></>
          )}
        </p>

        <p className="admin-hint">
          Admin: <strong>admin@shopnow.com</strong> / <strong>admin123</strong>
        </p>
      </div>
    </div>
  );
};

export default LoginSignup;