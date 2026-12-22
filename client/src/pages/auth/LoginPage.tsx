
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import {
  loginSchema,
  type LoginFormData,
} from "../../schemas/auth.schema";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [serverError, setServerError] = useState('');

  const from = location.state?.from?.pathname || '/marketplace';
  const successMessage = location.state?.message;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError('');

    try {
      await login(data);
      navigate(from, { replace: true });
    } catch (error) {
      if (isAxiosError(error)) {
        const message = error.response?.data?.message;

        setServerError(
          Array.isArray(message)
            ? message.join(' ')
            : message || 'Email ili lozinka nisu ispravni.',
        );
      } else {
        setServerError('Došlo je do greške. Pokušajte ponovo.');
      }
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-container">
        <Link to="/" className="auth-logo">
          SCENT SOCIETY
        </Link>

        <div className="auth-heading">
          <h1>Dobro došli nazad</h1>
          <p>Prijavite se na svoj Scent Society nalog.</p>
        </div>

        {successMessage && (
          <p role="status">{successMessage}</p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-field">
            <label htmlFor="email">Email adresa</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="vas@email.com"
              {...register('email')}
            />
            {errors.email && (
              <p className="field-error">{errors.email.message}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">Lozinka</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Unesite lozinku"
              {...register('password')}
            />
            {errors.password && (
              <p className="field-error">{errors.password.message}</p>
            )}
          </div>

          {serverError && (
            <p className="form-error" role="alert">
              {serverError}
            </p>
          )}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Prijavljivanje...' : 'Prijavite se'}
          </button>
        </form>

        <p className="auth-footer">
          Nemate nalog? <Link to="/register">Registrujte se</Link>
        </p>
      </section>
    </main>
  );
}
