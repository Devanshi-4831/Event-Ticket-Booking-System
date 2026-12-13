import { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { useBooking } from '../../../context/BookingContext';

export default function AuthModal() {
  const {
    authModal,
    closeAuthModal,
    loginUser,
    registerUser,
    requestPasswordOtp,
    resetPasswordWithOtp,
  } = useBooking();
  const [mode, setMode] = useState(authModal.mode || 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authModal.open) {
      setMode(authModal.mode || 'register');
      setError('');
      setInfoMsg('');
      setOtp('');
    }
  }, [authModal.open, authModal.mode]);

  if (!authModal.open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await registerUser({ name, email, password });
        setName('');
        setPassword('');
        setShowPassword(false);
        setMode('login');
        setInfoMsg('Account created! Please log in to continue.');
      } else if (mode === 'forgot') {
        const res = await requestPasswordOtp({ email });
        setOtp('');
        setPassword('');
        setMode('forgot-verify');
        setInfoMsg(res?.message || `OTP sent to ${email}. Valid for 10 minutes.`);
      } else if (mode === 'forgot-verify') {
        await resetPasswordWithOtp({ email, otp, newPassword: password });
        setOtp('');
        setPassword('');
        setShowPassword(false);
        setMode('login');
        setInfoMsg('Password updated! Please log in with your new password.');
      } else {
        await loginUser({ email, password });
        setName('');
        setEmail('');
        setPassword('');
        closeAuthModal();
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      const res = await requestPasswordOtp({ email });
      setInfoMsg(res?.message || `New OTP sent to ${email}.`);
    } catch (err) {
      setError(err.message || 'Could not resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const isForgotFlow = mode === 'forgot' || mode === 'forgot-verify';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Account authentication"
    >
      <div className="modal-card auth-modal-card">
        <button
          type="button"
          className="modal-close-btn"
          onClick={closeAuthModal}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div className="auth-modal-header">
          <h2>
            {mode === 'register'
              ? 'Create Your Account'
              : mode === 'forgot'
              ? 'Forgot Password'
              : mode === 'forgot-verify'
              ? 'Verify OTP & Reset Password'
              : 'Welcome Back'}
          </h2>
          <p>
            {mode === 'forgot'
              ? 'Enter your registered email to receive a 6-digit OTP.'
              : mode === 'forgot-verify'
              ? `Enter the 6-digit OTP sent to ${email} and set a new password.`
              : authModal.reason ||
                (mode === 'register'
                  ? 'Register first, then log in to book tickets and view passes.'
                  : 'Log in to access your tickets and complete booking.')}
          </p>
        </div>

        {!isForgotFlow && (
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
                setInfoMsg('');
              }}
            >
              <UserPlus size={15} /> Register
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
                setInfoMsg('');
              }}
            >
              <LogIn size={15} /> Login
            </button>
          </div>
        )}

        {infoMsg && <div className="auth-info-banner">{infoMsg}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="authName">Full Name</label>
              <div className="input-with-icon">
                <User size={16} />
                <input
                  id="authName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Mehta"
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="authEmail">Email Address</label>
            <div className="input-with-icon">
              <Mail size={16} />
              <input
                id="authEmail"
                type="email"
                required
                readOnly={mode === 'forgot-verify'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          {mode === 'forgot-verify' && (
            <div className="form-group">
              <div className="form-row-between">
                <label htmlFor="authOtp">6-Digit OTP</label>
                <button
                  type="button"
                  className="forgot-link-btn"
                  disabled={loading}
                  onClick={handleResendOtp}
                >
                  Resend OTP
                </button>
              </div>
              <div className="input-with-icon">
                <ShieldCheck size={16} />
                <input
                  id="authOtp"
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                />
              </div>
            </div>
          )}

          {mode !== 'forgot' && (
            <div className="form-group">
              <div className="form-row-between">
                <label htmlFor="authPassword">
                  {mode === 'forgot-verify' ? 'New Password' : 'Password'}
                </label>
                {!isForgotFlow && (
                  <button
                    type="button"
                    className="forgot-link-btn"
                    onClick={() => {
                      setMode('forgot');
                      setPassword('');
                      setOtp('');
                      setError('');
                      setInfoMsg('');
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="input-with-icon">
                {mode === 'forgot-verify' ? <KeyRound size={16} /> : <Lock size={16} />}
                <input
                  id="authPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  className="eye-toggle-btn"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'register'
              ? 'Register Account'
              : mode === 'forgot'
              ? 'Send OTP to Email'
              : mode === 'forgot-verify'
              ? 'Verify OTP & Update Password'
              : 'Login & Continue'}
          </button>

          {isForgotFlow && (
            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={() => {
                setMode('login');
                setOtp('');
                setError('');
                setInfoMsg('');
              }}
            >
              Back to Login
            </button>
          )}
        </form>

        {mode === 'login' && (
          <div className="demo-creds-box">
            <div>
              <strong>Demo User</strong>
              <span>aarav@showspot.com / user123</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setEmail('aarav@showspot.com');
                setPassword('user123');
              }}
            >
              Fill
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
