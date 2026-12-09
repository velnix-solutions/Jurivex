import React, { useEffect, useState } from 'react';
import { JurivexLogo } from '../components/JurivexLogo';
import { useApp } from '../context/AppContext';

export function SignInPage() {
  const { navigate, signIn } = useApp();
  const [email, setEmail] = useState('alex.morgan@examplecorp.com');
  const [password, setPassword] = useState('JurivexDemo2024!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Log In | Jurivex AI';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    signIn(email);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-brand-navy text-white p-12 flex-col justify-between">
        <div>
          <JurivexLogo variant="dark" showSubBrand onClick={() => navigate('landing')} />
        </div>

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/10 text-mono-sm font-mono uppercase tracking-wider text-brand-brass">
            Enterprise Contract Intelligence
          </div>
          <h2 className="font-headline text-display-md text-white">
            Verifiable Legal Analysis Across Every Workspace.
          </h2>
          <p className="text-body-lg text-light-on-primary-container/80">
            Review extracted obligations, inspect page-cited risk findings, and compare draft revisions inside an auditable legal command center.
          </p>

          <div className="p-5 rounded-md bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-mono-sm font-mono text-light-on-primary-container/75">
              <span>SAMPLE WORKSPACE TELEMETRY</span>
              <span className="text-brand-brass">ACTIVE</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-mono text-headline-sm font-semibold text-white tabular-nums">248</p>
                <p className="text-body-sm text-light-on-primary-container/70">Documents Managed</p>
              </div>
              <div>
                <p className="font-mono text-headline-sm font-semibold text-white tabular-nums">100%</p>
                <p className="text-body-sm text-light-on-primary-container/70">Source Traceability</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-body-sm text-light-on-primary-container/60">
          © 2024 Velnix Solutions • Built for Legal &amp; Compliance Teams
        </p>
      </div>

      {/* Right Sign-In Form */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center justify-between">
            <JurivexLogo showSubBrand onClick={() => navigate('landing')} />
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Back to Home
            </button>
          </div>

          <div className="bg-white rounded-md border border-light-outline-variant/60 auth-card-shadow p-8 space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-headline text-headline-lg text-light-primary">Welcome Back</h1>
              <p className="text-body-md text-light-on-surface-variant">
                Sign in to access your legal workspaces and contract intelligence tools.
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
                  className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant text-body-md text-light-primary focus:outline-none focus:border-brand-navy"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-label-md font-medium text-light-primary">Password</label>
                  <button
                    type="button"
                    onClick={() => navigate('forgot-password')}
                    className="text-label-md text-brand-brass hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded border border-light-outline-variant text-body-md text-light-primary focus:outline-none focus:border-brand-navy"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-light-outline hover:text-light-primary cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-body-sm text-light-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-light-outline-variant accent-brand-navy"
                />
                <span>Keep me signed in on this workstation</span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </form>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-light-outline-variant/60" />
              </div>
              <div className="relative flex justify-center text-label-md">
                <span className="px-3 bg-white text-light-outline">or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => signIn('alex.morgan@examplecorp.com', 'Alex Morgan')}
              className="w-full py-2.5 rounded border border-light-outline-variant bg-white hover:bg-light-surface-container-low text-label-lg font-medium text-light-primary flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-brand-navy">verified</span>
              <span>Continue with Enterprise SSO (Demo)</span>
            </button>

            <p className="text-center text-body-sm text-light-on-surface-variant">
              New to Jurivex AI?{' '}
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="font-semibold text-brand-navy hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
