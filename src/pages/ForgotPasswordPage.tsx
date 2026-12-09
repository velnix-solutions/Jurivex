import React, { useState } from 'react';
import { JurivexLogo } from '../components/JurivexLogo';
import { useApp } from '../context/AppContext';

export function ForgotPasswordPage() {
  const { navigate } = useApp();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid account email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-light-surface flex flex-col justify-between p-6">
      <div className="max-w-6xl w-full mx-auto pt-2">
        <JurivexLogo showSubBrand onClick={() => navigate('landing')} />
      </div>

      <div className="w-full max-w-md mx-auto bg-white rounded-md border border-light-outline-variant/60 auth-card-shadow p-8 space-y-6">
        {!submitted ? (
          <>
            <div className="w-11 h-11 rounded bg-brand-navy/5 text-brand-navy flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">lock_reset</span>
            </div>
            <div className="space-y-1.5">
              <h1 className="font-headline text-headline-lg text-light-primary">Reset Your Password</h1>
              <p className="text-body-md text-light-on-surface-variant">
                Enter the work email associated with your Jurivex AI account and we will dispatch recovery instructions.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded bg-light-error-container text-light-on-error-container text-body-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-navy"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary transition-colors cursor-pointer"
              >
                Send Reset Link
              </button>
            </form>
          </>
        ) : (
          <div className="space-y-5 text-center">
            <div className="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[26px]">mark_email_read</span>
            </div>
            <div className="space-y-1.5">
              <h1 className="font-headline text-headline-lg text-light-primary">Check Your Email</h1>
              <p className="text-body-md text-light-on-surface-variant">
                We sent a password reset link to <strong className="text-light-primary">{email}</strong>. The link expires in 30 minutes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="text-label-md font-medium text-brand-brass hover:underline cursor-pointer"
            >
              Didn&apos;t receive it? Try another email
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-light-outline-variant/40 text-center">
          <button
            type="button"
            onClick={() => navigate('signin')}
            className="inline-flex items-center gap-1.5 text-label-lg font-medium text-brand-navy hover:underline cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Back to Sign In</span>
          </button>
        </div>
      </div>

      <p className="text-center text-body-sm text-light-outline pb-2">
        © 2024 Velnix Solutions • Enterprise Legal Security
      </p>
    </div>
  );
}
