
import { useState } from 'react';
import { Link, useRouter } from '../../lib/router';
import { Logo } from '../../components/PublicHeader';
import { backendErrors } from '../../lib/validate';
import { request } from '../../api/client';


const EMPTY = {
  first_name: '',
  last_name: '',
  email: '',
  department: '',
  password: '',
  confirm_password: '',
};

export default function ICTAdminSignup() {
  const { navigate } = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState({});

  const departments = [
    'Information and Communication Technology',
    'Admissions',
    'Registry',
    'Postgraduate School',
    'Other',
  ];

  const validateField = (key, value, data = form) => {
    if (!value.trim()) return 'This field is required.';

    if (key === 'email' &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Enter a valid email address.';
    }

    if (key === 'password') {
      if (value.length < 8) return 'Password must be at least 8 characters.';
      if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
        return 'Password must contain a letter and a number.';
      }
    }

    if (key === 'confirm_password' && value !== data.password) {
      return 'Passwords do not match.';
    }

    return '';
  };

  const set = (key) => (e) => {
    const value = e.target.value;

    setForm((current) => {
      const next = { ...current, [key]: value };

      if (touched[key]) {
        setErrors((previous) => ({
          ...previous,
          [key]: validateField(key, value, next),
          form: '',
        }));
      }

      if (key === 'password' && touched.confirm_password) {
        setErrors((previous) => ({
          ...previous,
          confirm_password: validateField(
            'confirm_password',
            next.confirm_password,
            next
          ),
        }));
      }

      return next;
    });
  };

  const blur = (key) => () => {
    setTouched((previous) => ({ ...previous, [key]: true }));
    setErrors((previous) => ({
      ...previous,
      [key]: validateField(key, form[key]),
    }));
  };

  const fieldProps = (key) => ({
    id: key,
    value: form[key],
    onChange: set(key),
    onBlur: blur(key),
    className: errors[key] ? 'invalid' : '',
    'aria-invalid': !!errors[key],
  });

  const err = (key) =>
    errors[key] ? (
      <div className="field-error" role="alert">
        {errors[key]}
      </div>
    ) : null;

  async function submit(e) {
    e.preventDefault();

    const fields = Object.keys(EMPTY);
    const found = {};

    fields.forEach((key) => {
      const message = validateField(key, form[key]);
      if (message) found[key] = message;
    });

    setTouched(
      Object.fromEntries(fields.map((key) => [key, true]))
    );
    setErrors(found);

    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    setBusy(true);

    try {

        await request('/api/auth/create-ict-admin/', {
        method: 'POST',
        auth: false,
        body: {
            first_name: form.first_name.trim(),
            last_name: form.last_name.trim(),
            email: form.email.trim().toLowerCase(),
            department: form.department,
            password: form.password,
            confirm_password: form.confirm_password,
        },
        });

        navigate('/ict-admin/login?registered=1', {
        replace: true,
        });

    } catch (error) {
      const mapped = backendErrors(error.data);
      if (!Object.keys(mapped).length) {
        mapped.form = error.message || 'Unable to create account.';
      }
      setErrors(mapped);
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
          Create ICT admin account
        </h1>

        <p className="sub">
          Register your staff credentials to access the
          institutional administration portal.
        </p>

        <form
          onSubmit={submit}
          className="auth-form"
          noValidate
        >
          <div className="field">
            <label htmlFor="first_name">First name</label>
            <input
              {...fieldProps('first_name')}
              autoComplete="given-name"
              placeholder="Enter your first name"
            />
            {err('first_name')}
          </div>

          <div className="field">
            <label htmlFor="last_name">Last name</label>
            <input
              {...fieldProps('last_name')}
              autoComplete="family-name"
              placeholder="Enter your last name"
            />
            {err('last_name')}
          </div>

          <div className="field">
            <label htmlFor="email">Official email address</label>
            <input
              {...fieldProps('email')}
              type="email"
              autoComplete="email"
              placeholder="name@institution.edu.ng"
            />
            {err('email')}
          </div>


          <div className="field">
            <label htmlFor="department">Department</label>
            <select
              {...fieldProps('department')}
              value={form.department}
            >
              <option value="">Select department</option>
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
            {err('department')}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              {...fieldProps('password')}
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
            />
            {err('password') || (
              <div className="field-hint">
                At least 8 characters, with a letter and a number.
              </div>
            )}
          </div>

          <div className="field">
            <label htmlFor="confirm_password">
              Confirm password
            </label>
            <input
              {...fieldProps('confirm_password')}
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your password"
            />
            {err('confirm_password')}
          </div>



          {errors.form && (
            <div className="alert alert-error" role="alert">
              {errors.form}
            </div>
          )}

          <button
            className="btn btn-primary btn-block btn-lg"
            disabled={busy}
          >
            {busy ? 'Creating account…' : 'Create ICT admin account'}
          </button>
        </form>

        <p className="auth-links">
          Already have an account?{' '}
          <Link to="/ict-admin/login">Sign in</Link>
        </p>

        <Link to="/" className="back-link">
          ← Back to portal home
        </Link>
      </div>
    </div>
  );
}
