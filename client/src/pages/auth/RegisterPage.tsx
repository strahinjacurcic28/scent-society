
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import {
  registerSchema,
  type RegisterFormData,
} from '../../schemas/auth.schema';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError('');

    try {
      const { confirmPassword, ...registrationData } = data;

      await registerUser(registrationData);

      navigate('/login', {
        state: {
          message: 'Nalog je uspešno kreiran. Sada se možete prijaviti.',
        },
      });
    } catch (error) {
      if (isAxiosError(error)) {
        const message = error.response?.data?.message;

        setServerError(
          Array.isArray(message)
            ? message.join(' ')
            : message || 'Registracija nije uspela. Pokušajte ponovo.',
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
          <h1>Kreirajte nalog</h1>
          <p>Pridružite se zajednici ljubitelja parfema.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-field">
            <label htmlFor="displayName">Ime i prezime</label>
            <input
              id="displayName"
              type="text"
              autoComplete="name"
              placeholder="Vaše ime"
              {...register('displayName')}
            />
            {errors.displayName && (
              <p className="field-error">
                {errors.displayName.message}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="username">Korisničko ime</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              placeholder="korisnicko_ime"
              {...register('username')}
            />
            {errors.username && (
              <p className="field-error">
                {errors.username.message}
              </p>
            )}
          </div>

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
              <p className="field-error">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">Lozinka</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Najmanje 12 karaktera"
              {...register('password')}
            />
            {errors.password && (
              <p className="field-error">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="confirmPassword">Potvrdite lozinku</label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Ponovite lozinku"
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p className="field-error">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {serverError && (
            <p className="form-error" role="alert">
              {serverError}
            </p>
          )}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Kreiranje naloga...' : 'Kreirajte nalog'}
          </button>
        </form>

        <p className="auth-footer">
          Već imate nalog? <Link to="/login">Prijavite se</Link>
        </p>
      </section>
    </main>
  );
}
