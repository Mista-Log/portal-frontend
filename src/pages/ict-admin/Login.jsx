
import { useState } from 'react';
import { Link, useRouter } from '../../lib/router';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../../components/PublicHeader';

export default function ICTAdminLogin() {
  const { login } = useAuth();
  const { navigate } = useRouter();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => {
    setForm((previous) => ({
      ...previous,
      [key]: e.target.value,
    }));

    setErrors((previous) => ({
      ...previous,
      [key]: '',
      form: '',
    }));
  };

  async function submit(e) {
  e.preventDefault();

  const found = {};

  if (!form.email.trim()) {
    found.email = 'Email address is required.';
  }

  if (!form.password) {
    found.password = 'Password is required.';
  }

  setErrors(found);

  if (Object.keys(found).length) return;

  setBusy(true);

  try {
    await login(
      form.email.trim().toLowerCase(),
      form.password,
      'staff'
    );

    navigate('/admin', { replace: true });

  } catch (error) {
    console.error('ICT Admin Login Error:', error);

    setErrors({
      form: error.message || 'Unable to sign in. Please try again.',
    });
  } finally {
    setBusy(false);
  }
}

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <Logo />

        <p className="overline">ICT Administration</p>

        <h1 className="auth-title">
          Welcome back
        </h1>

        <p className="sub">
          Sign in with your official staff credentials
          to access the administration portal.
        </p>

        <form
          onSubmit={submit}
          className="auth-form"
          noValidate
        >
          <div className="field">
            <label htmlFor="email">Official email address</label>

            <input
              id="email"
              type="email"
              value={form.email}
              onChange={set('email')}
              autoComplete="username"
              placeholder="name@institution.edu.ng"
              className={errors.email ? 'invalid' : ''}
            />

            {errors.email && (
              <div className="field-error">
                {errors.email}
              </div>
            )}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              value={form.password}
              onChange={set('password')}
              autoComplete="current-password"
              placeholder="Enter your password"
              className={errors.password ? 'invalid' : ''}
            />

            {errors.password && (
              <div className="field-error">
                {errors.password}
              </div>
            )}
          </div>

          {errors.form && (
            <div className="alert alert-error" role="alert">
              {errors.form}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={busy}
          >
            {busy ? 'Signing in…' : 'Sign in to ICT portal'}
          </button>
        </form>

        <p className="auth-links">
          Don't have an account?{' '}
          <Link to="/ict-admin/signup">
            Create an account
          </Link>
        </p>

        <Link to="/" className="back-link">
          ← Back to portal home
        </Link>
      </div>
    </div>
  );
}
