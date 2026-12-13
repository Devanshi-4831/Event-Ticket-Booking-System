import { Shield, Eye, EyeOff } from 'lucide-react';

export default function Login({
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  loginError,
  onSubmit,
}) {
  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-badge">
          <Shield size={14} /> ShowSpot Admin Portal
        </div>
        <h1>Admin Sign In</h1>
        <p className="login-sub">
          Manage events, unique event codes, seat inventory, and bookings.
        </p>

        <form onSubmit={onSubmit}>
          <div className="form-group" style={{ marginBottom: 12 }}>
            <label htmlFor="adminEmail">Admin Email</label>
            <input
              id="adminEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@showspot.com"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label htmlFor="adminPass">Password</label>
            <div className="password-input-wrap">
              <input
                id="adminPass"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {loginError && <p className="error-text">{loginError}</p>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Sign In to Admin Panel
          </button>
        </form>

        <div className="demo-creds-card">
          <div>
            <div className="demo-creds-title">Demo Admin Credentials</div>
            <div className="demo-creds-lines">
              Email: <code>admin@showspot.com</code>
              <br />
              Password: <code>admin123</code>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setEmail('admin@showspot.com');
              setPassword('admin123');
            }}
          >
            Fill
          </button>
        </div>
      </div>
    </div>
  );
}
