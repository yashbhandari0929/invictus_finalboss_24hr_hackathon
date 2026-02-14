import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/api';
import { FiCpu, FiUser, FiLock, FiAlertCircle } from 'react-icons/fi';

const Login = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await login(credentials);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      position: 'relative',
      overflow: 'hidden',
    },
    bgCircle1: {
      position: 'absolute',
      width: '400px',
      height: '400px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)',
      top: '-100px',
      right: '-100px',
      pointerEvents: 'none',
    },
    bgCircle2: {
      position: 'absolute',
      width: '300px',
      height: '300px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)',
      bottom: '-50px',
      left: '-50px',
      pointerEvents: 'none',
    },
    card: {
      background: 'rgba(255,255,255,0.05)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '24px',
      padding: '48px 40px',
      width: '100%',
      maxWidth: '420px',
      boxShadow: '0 25px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
      position: 'relative',
      zIndex: 1,
    },
    logoWrap: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      marginBottom: '32px',
    },
    logoIcon: {
      width: '48px',
      height: '48px',
      background: 'linear-gradient(135deg, #2563eb, #10b981)',
      borderRadius: '14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 8px 20px rgba(37,99,235,0.4)',
    },
    logoText: {
      fontSize: '22px',
      fontWeight: '700',
      color: '#ffffff',
      letterSpacing: '-0.5px',
    },
    logoSub: {
      fontSize: '12px',
      color: 'rgba(255,255,255,0.4)',
      letterSpacing: '2px',
      textTransform: 'uppercase',
      fontWeight: '500',
    },
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#ffffff',
      textAlign: 'center',
      marginBottom: '8px',
      letterSpacing: '-0.5px',
    },
    subtitle: {
      fontSize: '14px',
      color: 'rgba(255,255,255,0.5)',
      textAlign: 'center',
      marginBottom: '32px',
    },
    errorBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      background: 'rgba(239,68,68,0.1)',
      border: '1px solid rgba(239,68,68,0.3)',
      borderRadius: '12px',
      padding: '12px 16px',
      marginBottom: '24px',
      color: '#fca5a5',
      fontSize: '14px',
    },
    fieldGroup: {
      marginBottom: '20px',
    },
    label: {
      display: 'block',
      fontSize: '13px',
      fontWeight: '600',
      color: 'rgba(255,255,255,0.7)',
      marginBottom: '8px',
      letterSpacing: '0.3px',
    },
    inputWrap: {
      position: 'relative',
    },
    inputIcon: {
      position: 'absolute',
      left: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: 'rgba(255,255,255,0.3)',
      pointerEvents: 'none',
      fontSize: '16px',
      display: 'flex',
      alignItems: 'center',
    },
    input: (focused) => ({
      width: '100%',
      padding: '14px 14px 14px 44px',
      background: focused ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.05)',
      border: focused ? '1px solid rgba(37,99,235,0.8)' : '1px solid rgba(255,255,255,0.1)',
      borderRadius: '12px',
      color: '#ffffff',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s ease',
      boxSizing: 'border-box',
      boxShadow: focused ? '0 0 0 3px rgba(37,99,235,0.2)' : 'none',
    }),
    button: (loading) => ({
      width: '100%',
      padding: '15px',
      background: loading
        ? 'rgba(37,99,235,0.5)'
        : 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
      border: 'none',
      borderRadius: '12px',
      color: '#ffffff',
      fontSize: '15px',
      fontWeight: '600',
      cursor: loading ? 'not-allowed' : 'pointer',
      marginTop: '8px',
      transition: 'all 0.2s ease',
      boxShadow: loading ? 'none' : '0 8px 20px rgba(37,99,235,0.4)',
      letterSpacing: '0.3px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
    }),
    divider: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      margin: '24px 0',
    },
    dividerLine: {
      flex: 1,
      height: '1px',
      background: 'rgba(255,255,255,0.1)',
    },
    dividerText: {
      fontSize: '12px',
      color: 'rgba(255,255,255,0.3)',
    },
    credBox: {
      background: 'rgba(16,185,129,0.08)',
      border: '1px solid rgba(16,185,129,0.2)',
      borderRadius: '12px',
      padding: '12px 16px',
      textAlign: 'center',
    },
    credText: {
      fontSize: '13px',
      color: 'rgba(255,255,255,0.5)',
      marginBottom: '4px',
    },
    credValue: {
      fontSize: '14px',
      color: '#10b981',
      fontWeight: '600',
      fontFamily: 'monospace',
      letterSpacing: '1px',
    },
    spinner: {
      width: '18px',
      height: '18px',
      border: '2px solid rgba(255,255,255,0.3)',
      borderTopColor: '#ffffff',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    },
  };

  return (
    <div style={styles.page}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: rgba(255,255,255,0.25) !important; }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 100px #1e3a5f inset !important;
          -webkit-text-fill-color: #ffffff !important;
        }
        button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 12px 25px rgba(37,99,235,0.5) !important;
        }
        button:active:not(:disabled) {
          transform: translateY(0);
        }
      `}</style>

      <div style={styles.bgCircle1} />
      <div style={styles.bgCircle2} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>
            <FiCpu color="#ffffff" size={24} />
          </div>
          <div>
            <div style={styles.logoText}>PCB Inventory</div>
            <div style={styles.logoSub}>Management System</div>
          </div>
        </div>

        {/* Heading */}
        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Sign in to your account to continue</p>

        {/* Error */}
        {error && (
          <div style={styles.errorBox}>
            <FiAlertCircle size={16} style={{ flexShrink: 0 }} />
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Username</label>
            <div style={styles.inputWrap}>
              <span style={styles.inputIcon}>
                <FiUser size={16} />
              </span>
              <input
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                onFocus={() => setFocusedField('username')}
                onBlur={() => setFocusedField(null)}
                style={styles.input(focusedField === 'username')}
                placeholder="Enter your username"
                required
              />
            </div>
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrap}>
              <span style={styles.inputIcon}>
                <FiLock size={16} />
              </span>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                style={styles.input(focusedField === 'password')}
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.button(loading)}>
            {loading ? (
              <>
                <div style={styles.spinner} />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Divider */}
        <div style={styles.divider}>
          <div style={styles.dividerLine} />
          <span style={styles.dividerText}>default credentials</span>
          <div style={styles.dividerLine} />
        </div>

        {/* Credentials hint */}
        <div style={styles.credBox}>
          <div style={styles.credText}>Use these to get started</div>
          <div style={styles.credValue}>admin / admin123</div>
        </div>
      </div>
    </div>
  );
};

export default Login;