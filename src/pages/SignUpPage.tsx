import React, { useState } from 'react';
import { JurivexLogo } from '../components/JurivexLogo';
import { useApp } from '../context/AppContext';

export function SignUpPage() {
  const { navigate, signUp } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('Please accept the Terms of Service and Privacy Policy.');
      return;
    }
    setError('');
    signUp(fullName, email, organization || 'Legal Practice');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface">
      <div className="hidden lg:flex lg:col-span-5 bg-brand-navy text-white p-12 flex-col justify-between">
        <JurivexLogo variant="dark" showSubBrand onClick={() => navigate('landing')} />
        <div className="space-y-6">
          <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass">
            Onboarding
          </p>
          <h2 className="font-headline text-display-md text-white">
            Establish Your Legal Intelligence Workspace.
          </h2>
          <ul className="space-y-3 text-body-md text-light-on-primary-container/85">
            <li className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-brand-brass text-[20px]">check_circle</span>
              <span>Instant clause extraction and risk stratification across contracts</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-brand-brass text-[20px]">check_circle</span>
              <span>Verifiable Ask Jurivex assistant with inline source quotes</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-brand-brass text-[20px]">check_circle</span>
              <span>Isolated workspace permissions for counsel &amp; stakeholders</span>
            </li>
          </ul>
        </div>
        <p className="text-body-sm text-light-on-primary-container/60">
          © 2024 Velnix Solutions • Enterprise Legal Platform
        </p>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <JurivexLogo showSubBrand onClick={() => navigate('landing')} />
          </div>

          <div className="bg-white rounded-md border border-light-outline-variant/60 auth-card-shadow p-8 space-y-5">
            <div>
              <h1 className="font-headline text-headline-lg text-light-primary">Create Your Account</h1>
              <p className="text-body-sm text-light-on-surface-variant mt-1">
                Get started with Jurivex AI for your legal team.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded bg-light-error-container text-light-on-error-container text-body-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full px-3.5 py-2 rounded border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-navy"
                />
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">Work Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex.morgan@company.com"
                  className="w-full px-3.5 py-2 rounded border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-navy"
                />
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">
                  Organization / Law Firm
                </label>
                <input
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="ExampleCorp Legal"
                  className="w-full px-3.5 py-2 rounded border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-navy"
                />
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full px-3.5 py-2 pr-10 rounded border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-navy"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-light-outline cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2 rounded border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-navy"
                />
              </div>

              <label className="flex items-start gap-2.5 text-body-sm text-light-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 accent-brand-navy"
                />
                <span>
                  I agree to the Velnix Solutions Terms of Service and Responsible Legal AI Confidentiality Policy.
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary transition-colors cursor-pointer"
              >
                Create Account
              </button>
            </form>

            <p className="text-center text-body-sm text-light-on-surface-variant">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('signin')}
                className="font-semibold text-brand-navy hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
