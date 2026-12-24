import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DEMO_CLINICIAN_PROFILES } from '../../services/authService';
import { PreliminaryBanner } from '../../components/common/PreliminaryBanner';
import {
  Activity,
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Clock,
  AlertTriangle,
  Stethoscope,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated, isExpired, clearExpiryNotice } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Retrieve origin route for post-login restoration
  const fromPath = (location.state as any)?.from?.pathname || '/dashboard';
  const wasExpired = (location.state as any)?.expired || isExpired;

  const [email, setEmail] = useState('clinician@hospital.org');
  const [password, setPassword] = useState('clinician2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  // If already authenticated, redirect to destination
  useEffect(() => {
    if (isAuthenticated) {
      navigate(fromPath, { replace: true });
    }
  }, [isAuthenticated, navigate, fromPath]);

  // Clean up expiry notice on unmount or dismiss
  useEffect(() => {
    return () => {
      clearExpiryNotice();
    };
  }, [clearExpiryNotice]);

  const validateForm = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = 'Institutional email or ID is required.';
    }
    if (!password.trim()) {
      errors.password = 'Credential password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login(email, password, { rememberMe });
      showToast({
        type: 'success',
        title: 'Session Authenticated (Flow 02)',
        message: `Welcome ${user.name} (${user.role})`,
      });
      navigate(fromPath, { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid institutional credentials. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectDemoProfile = (profileEmail: string) => {
    const profile = DEMO_CLINICIAN_PROFILES[profileEmail];
    if (profile) {
      setEmail(profileEmail);
      setPassword(profile.defaultPassword);
      setFieldErrors({});
      setErrorMessage('');
    }
  };

  const handleSimulateInvalidLogin = async () => {
    setEmail('clinician@hospital.org');
    setPassword('wrong-password-demo');
    setFieldErrors({});
    setIsSubmitting(true);
    try {
      await login('clinician@hospital.org', 'wrong', { rememberMe });
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid institutional credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 20%, #0d1b32 0%, #070b13 75%)',
        padding: '1.5rem 1rem',
        overflowX: 'hidden',
      }}
    >
      <div
        className="glass-card animate-fade-in"
        style={{
          width: '100%',
          maxWidth: 520,
          padding: '2.5rem',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 25px 60px -15px rgba(0,0,0,0.8), 0 0 40px rgba(14, 165, 233, 0.1)',
          border: '1px solid rgba(56, 189, 248, 0.22)',
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #0284c7, #06b6d4)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 0 25px rgba(6, 182, 212, 0.45)',
              marginBottom: '0.85rem',
            }}
          >
            <Activity size={32} />
          </div>

          <h1
            style={{
              fontSize: '1.45rem',
              fontWeight: 800,
              color: '#fff',
              letterSpacing: '-0.02em',
              lineHeight: 1.25,
            }}
          >
            Explainable AI MSK Screening
          </h1>

          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
            Musculoskeletal Abnormality Screening & Decision-Support System
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              marginTop: '0.65rem',
              fontSize: '0.7rem',
              fontFamily: 'var(--font-mono)',
              color: 'var(--accent-cyan)',
              background: 'rgba(6, 182, 212, 0.12)',
              padding: '0.2rem 0.65rem',
              borderRadius: '4px',
              border: '1px solid rgba(6, 182, 212, 0.25)',
            }}
          >
            <span>FLOW 02 — APPLICATION ENTRY & AUTHENTICATION</span>
          </div>
        </div>

        {/* Mandatory Preliminary Medical Notice */}
        <PreliminaryBanner compact={false} />

        {/* Session Expiry Banner (Flow 02 Session Expiry state) */}
        {wasExpired && (
          <div
            role="alert"
            className="animate-fade-in"
            style={{
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              borderLeft: '4px solid #f59e0b',
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
              margin: '1.25rem 0',
            }}
          >
            <Clock size={20} style={{ color: '#f59e0b', flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: '0.825rem', color: 'var(--text-primary)', lineHeight: 1.45 }}>
              <strong style={{ color: '#fcd34d' }}>Session Timeout (Re-Authentication Required):</strong>
              <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                Your clinical session has expired for patient data privacy compliance. Your unfinalized analysis state has been safely preserved. Please re-authenticate to resume.
              </div>
            </div>
          </div>
        )}

        {/* Credential Error Message (Flow 02 Login Failure state) */}
        {errorMessage && (
          <div
            role="alert"
            className="animate-fade-in"
            style={{
              background: 'rgba(244, 63, 94, 0.12)',
              border: '1px solid rgba(244, 63, 94, 0.4)',
              borderLeft: '4px solid #f43f5e',
              color: '#fda4af',
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
              margin: '1rem 0',
            }}
          >
            <AlertTriangle size={18} style={{ color: '#f43f5e', flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: '#fff' }}>Access Denied:</strong> {errorMessage}
            </div>
          </div>
        )}

        {/* Primary Login Form */}
        <form onSubmit={handleLogin} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div>
            <label
              htmlFor="institutional-id"
              style={{
                display: 'block',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '0.4rem',
              }}
            >
              Institutional Email / Clinician ID
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                background: 'rgba(255, 255, 255, 0.05)',
                border: fieldErrors.email ? '1px solid #f43f5e' : '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '0.65rem 0.85rem',
                transition: 'border-color 0.2s ease',
              }}
            >
              <Mail size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                id="institutional-id"
                type="email"
                autoComplete="username"
                value={email}
                disabled={isSubmitting}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="clinician@hospital.org"
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  width: '100%',
                }}
              />
            </div>
            {fieldErrors.email && (
              <div id="email-error" style={{ fontSize: '0.75rem', color: '#f87171', marginTop: 4 }}>
                {fieldErrors.email}
              </div>
            )}
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <label
                htmlFor="credential-password"
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                }}
              >
                Security Key / Password
              </label>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Demo pwd: <code style={{ color: 'var(--accent-cyan)' }}>clinician2026</code>
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                background: 'rgba(255, 255, 255, 0.05)',
                border: fieldErrors.password ? '1px solid #f43f5e' : '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '0.65rem 0.85rem',
              }}
            >
              <Lock size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                id="credential-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                disabled={isSubmitting}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                placeholder="••••••••••••"
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  width: '100%',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 2,
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password && (
              <div id="password-error" style={{ fontSize: '0.75rem', color: '#f87171', marginTop: 4 }}>
                {fieldErrors.password}
              </div>
            )}
          </div>

          {/* Remember Session Checkbox */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: 'var(--accent-cyan)', cursor: 'pointer' }}
              />
              <span>Remember session on this workstation</span>
            </label>

            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {rememberMe ? '24h persistence' : '30m idle timeout'}
            </span>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting}
            style={{ width: '100%', padding: '0.8rem', fontSize: '0.95rem', marginTop: '0.25rem' }}
          >
            {isSubmitting ? 'Authenticating Clinical Session...' : 'Sign In to Clinical Screening Portal'}
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Demo Fast-Login Section with Multiple Roles */}
        <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Stethoscope size={13} style={{ color: 'var(--accent-cyan)' }} />
            <span>One-Click Clinician Profiles (Demo / Test)</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {Object.values(DEMO_CLINICIAN_PROFILES).map((item) => (
              <button
                key={item.user.id}
                type="button"
                onClick={() => handleSelectDemoProfile(item.user.email)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.55rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  background: email === item.user.email ? 'rgba(14, 165, 233, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                  border: email === item.user.email ? '1px solid #0ea5e9' : '1px solid var(--border-subtle)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.825rem', fontWeight: 600, color: '#fff' }}>
                    {item.user.name}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {item.user.role} · {item.user.department}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--accent-cyan)',
                  }}
                >
                  Select
                </span>
              </button>
            ))}
          </div>

          {/* Quick failure tester button to verify Login Failure branch */}
          <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={handleSimulateInvalidLogin}
              style={{
                fontSize: '0.75rem',
                color: '#f87171',
                textDecoration: 'underline',
                cursor: 'pointer',
                opacity: 0.8,
              }}
            >
              Test Invalid Credentials (Trigger Login Failure Branch)
            </button>
          </div>
        </div>

        {/* Security & Audit notice */}
        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
          }}
        >
          <ShieldCheck size={14} style={{ color: 'var(--accent-emerald)' }} />
          <span>Local Mock Session · HIPAA Audit Gated · Decision Support Only</span>
        </div>
      </div>
    </div>
  );
};
