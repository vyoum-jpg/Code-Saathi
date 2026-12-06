'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth/AuthContext';

type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password';

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resendSignupConfirmation,
    resetPassword,
    updatePassword,
    loading: authLoading
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [mounted, setMounted] = useState(false);

  // Initialize mode from URL on client side
  React.useEffect(() => {
    setMounted(true);
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode') as AuthMode | null;
    if (modeParam && ['login', 'register', 'forgot-password', 'reset-password'].includes(modeParam)) {
      setMode(modeParam);
    }
  }, []);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(false);

  // Handle URL-based mode changes (e.g., from email links)
  React.useEffect(() => {
    if (!mounted) return;

    // Read all values inside effect to ensure we have the correct searchParams values after hydration
    const currentMode = searchParams.get('mode') as AuthMode | null;
    const currentError = searchParams.get('error');
    const currentType = searchParams.get('type');

    if (currentMode && ['login', 'register', 'forgot-password', 'reset-password'].includes(currentMode)) {
      setMode(currentMode);
    } else if (currentType === 'recovery') {
      setMode('reset-password');
    } else if (currentError) {
      setError(currentError === 'auth_failed'
        ? 'Authentication failed. Please try again.'
        : 'An error occurred. Please try again.');
    }
  }, [searchParams, mounted]);

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePassword = (password: string) => {
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
    return null;
  };

  const handleGoogleSignIn = async () => {
    clearMessages();
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign in error:', err);
      setError('Failed to sign in with Google. Please try again.');
      setLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmail(email, password);
      router.push('/learn');
      router.refresh();
    } catch (err: any) {
      console.error('Email sign in error:', err);
      const errorCode = String(err?.code || '').toLowerCase();
      const errorMessage = String(err?.message || 'Invalid email or password');
      if (errorCode === 'email_not_confirmed' || /email not confirmed/i.test(errorMessage)) {
        setPendingConfirmation(true);
        setError('Your email address has not been confirmed yet. Request a new confirmation link below.');
      } else {
        setError(errorMessage);
      }
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const result = await signUpWithEmail(email, password);
      setPassword('');
      setConfirmPassword('');
      setMode('login');
      if (result.needsEmailConfirmation) {
        setPendingConfirmation(true);
        setSuccess('Your signup was accepted, but your email must be confirmed before you can sign in. Check your inbox and spam folder. You can request another confirmation link below.');
      } else {
        setPendingConfirmation(false);
        setSuccess('Your account is ready. Redirecting you to Learn...');
        router.push('/learn');
        router.refresh();
      }
      setLoading(false);
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.message || 'Failed to create account. Please try again.');
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!email || !validateEmail(email)) {
      setError('Enter the email address you used to create your account.');
      return;
    }

    clearMessages();
    setLoading(true);
    try {
      await resendSignupConfirmation(email);
      setSuccess('A new confirmation email has been requested. Check your inbox and spam folder. If it still does not arrive, the site administrator must configure the Supabase email provider.');
    } catch (err: any) {
      console.error('Resend confirmation error:', err);
      setError(err?.message || 'Could not resend the confirmation email. Check the Supabase email provider configuration.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email);
      setSuccess('Password reset email sent! Check your inbox (and spam folder).');
      setMode('login');
      setEmail('');
      setLoading(false);
    } catch (err: any) {
      console.error('Forgot password error:', err);
      setError(err.message || 'Failed to send reset email. Please try again.');
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!password || !confirmPassword) {
      setError('Please fill in both fields');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await updatePassword(password);
      setSuccess('Password updated! Redirecting to login...');
      setTimeout(() => {
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        setLoading(false);
      }, 1500);
    } catch (err: any) {
      console.error('Reset password error:', err);
      setError(err.message || 'Failed to update password. Please try again.');
      setLoading(false);
    }
  };

  const renderForm = () => {
    switch (mode) {
      case 'login':
        return (
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setPendingConfirmation(false); clearMessages(); }}
                className={cn(
                  'w-full px-4 py-3 rounded-lg border bg-background',
                  'focus-visible-ring text-foreground placeholder:text-muted-foreground/60',
                  error && 'border-red-500/50'
                )}
                placeholder="you@example.com"
                disabled={loading || authLoading}
                autoComplete="email"
                autoFocus
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="password" className="block text-sm font-medium text-foreground">
                  Password
                </label>
                <Link href="/login?mode=forgot-password" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearMessages(); }}
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border bg-background',
                    'focus-visible-ring text-foreground placeholder:text-muted-foreground/60',
                    'pr-12',
                    error && 'border-red-500/50'
                  )}
                  placeholder="••••••••"
                  disabled={loading || authLoading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || authLoading}
              className={cn(
                'w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors',
                'bg-primary text-primary-foreground hover:bg-primary/90',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'focus-visible-ring'
              )}
            >
              <span>Sign In</span>
              {(loading || authLoading) && (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
            </button>
          </form>
        );

      case 'register':
        return (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-foreground mb-1">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setPendingConfirmation(false); clearMessages(); }}
                className={cn(
                  'w-full px-4 py-3 rounded-lg border bg-background',
                  'focus-visible-ring text-foreground placeholder:text-muted-foreground/60',
                  error && 'border-red-500/50'
                )}
                placeholder="you@example.com"
                disabled={loading || authLoading}
                autoComplete="email"
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-foreground mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearMessages(); }}
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border bg-background',
                    'focus-visible-ring text-foreground placeholder:text-muted-foreground/60',
                    'pr-12',
                    error && 'border-red-500/50'
                  )}
                  placeholder="At least 8 characters"
                  disabled={loading || authLoading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Must be 8+ chars with uppercase, lowercase, and number</p>
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-sm font-medium text-foreground mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="reg-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); clearMessages(); }}
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border bg-background',
                    'focus-visible-ring text-foreground placeholder:text-muted-foreground/60',
                    'pr-12',
                    error && 'border-red-500/50'
                  )}
                  placeholder="Confirm your password"
                  disabled={loading || authLoading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || authLoading}
              className={cn(
                'w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors',
                'bg-primary text-primary-foreground hover:bg-primary/90',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'focus-visible-ring'
              )}
            >
              <span>Create Account</span>
              {loading && (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
            </button>
          </form>
        );

      case 'forgot-password':
        return (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter your email and we'll send you a link to reset your password.
            </p>
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-medium text-foreground mb-1">
                Email
              </label>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setPendingConfirmation(false); clearMessages(); }}
                className={cn(
                  'w-full px-4 py-3 rounded-lg border bg-background',
                  'focus-visible-ring text-foreground placeholder:text-muted-foreground/60',
                  error && 'border-red-500/50'
                )}
                placeholder="you@example.com"
                disabled={loading || authLoading}
                autoComplete="email"
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading || authLoading}
              className={cn(
                'w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors',
                'bg-primary text-primary-foreground hover:bg-primary/90',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'focus-visible-ring'
              )}
            >
              <span>Send Reset Link</span>
              {loading && (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
            </button>
          </form>
        );

      case 'reset-password':
        return (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter your new password below.
            </p>
            <div>
              <label htmlFor="reset-password" className="block text-sm font-medium text-foreground mb-1">
                New Password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearMessages(); }}
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border bg-background',
                    'focus-visible-ring text-foreground placeholder:text-muted-foreground/60',
                    'pr-12',
                    error && 'border-red-500/50'
                  )}
                  placeholder="At least 8 characters"
                  disabled={loading || authLoading}
                  autoComplete="new-password"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Must be 8+ chars with uppercase, lowercase, and number</p>
            </div>

            <div>
              <label htmlFor="reset-confirm" className="block text-sm font-medium text-foreground mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); clearMessages(); }}
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border bg-background',
                    'focus-visible-ring text-foreground placeholder:text-muted-foreground/60',
                    'pr-12',
                    error && 'border-red-500/50'
                  )}
                  placeholder="Confirm your password"
                  disabled={loading || authLoading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || authLoading}
              className={cn(
                'w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors',
                'bg-primary text-primary-foreground hover:bg-primary/90',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'focus-visible-ring'
              )}
            >
              <span>Update Password</span>
              {loading && (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
            </button>
          </form>
        );

      default:
        return null;
    }
  };

  const getModeContent = () => {
    switch (mode) {
      case 'login':
        return {
          title: 'Welcome back, yaar! 👋',
          description: 'Sign in to save your progress, track submissions, and chat with Code Yaar',
          switchText: "Don't have an account?",
          switchLink: '/login?mode=register',
          switchLabel: 'Sign up',
        };
      case 'register':
        return {
          title: 'Create your account 🚀',
          description: 'Join Code Sathi and start learning with Code Yaar today',
          switchText: 'Already have an account?',
          switchLink: '/login',
          switchLabel: 'Sign in',
        };
      case 'forgot-password':
        return {
          title: 'Forgot password? 🔑',
          description: 'No worries, we\'ll send you a reset link',
          switchText: 'Remember your password?',
          switchLink: '/login',
          switchLabel: 'Sign in',
        };
      case 'reset-password':
        return {
          title: 'Set new password 🔐',
          description: 'Your new password must be different from previous ones',
          switchText: '',
          switchLink: '',
          switchLabel: '',
        };
    }
  };

  const content = getModeContent();

  // Show loading state while client-side initialization
  if (!mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <Link href="/" className="inline-flex items-center gap-2" aria-label="Code Sathi Home">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center">
                <span className="text-xl">🤝</span>
              </div>
              <span className="font-bold text-2xl text-foreground">Code Sathi</span>
            </Link>
          </div>
          <div className="bg-card border rounded-2xl p-8 shadow-xl">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2" aria-label="Code Sathi Home">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center">
              <span className="text-xl">🤝</span>
            </div>
            <span className="font-bold text-2xl text-foreground">Code Sathi</span>
          </Link>
          <h2 className="mt-6 text-3xl font-bold">{content.title}</h2>
          <p className="mt-2 text-muted-foreground">{content.description}</p>
        </div>

        <div className="bg-card border rounded-2xl p-8 shadow-xl">
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
              {success}
            </div>
          )}

          {renderForm()}

          {pendingConfirmation && mode === 'login' && (
            <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
              <p className="text-sm text-amber-200 mb-3">
                Confirmation is still pending for {email || 'your email address'}. The same address must be used below.
              </p>
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={loading || authLoading || !email}
                className="w-full rounded-lg border border-amber-400/40 px-4 py-2 text-sm font-medium text-amber-100 hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Resend confirmation email
              </button>
            </div>
          )}

          {content.switchText && (
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                {content.switchText}{' '}
                <Link href={content.switchLink} className="text-primary hover:underline font-medium">
                  {content.switchLabel}
                </Link>
              </p>
            </div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <>
              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-card text-muted-foreground">Or continue with</span>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  <button
                    onClick={handleGoogleSignIn}
                    disabled={loading || authLoading}
                    className={cn(
                      'w-full flex items-center justify-center gap-3 px-4 py-3 border rounded-lg text-base font-medium transition-colors',
                      'bg-background text-foreground hover:bg-muted',
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                      'focus-visible-ring'
                    )}
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                    {loading && (
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground">
                  By continuing, you agree to our{' '}
                  <Link href="/terms" className="text-primary hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="text-primary hover:underline">
                    Privacy Policy
                  </Link>
                </p>
              </div>

              <div className="mt-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Just browsing?{' '}
                  <Link href="/learn" className="text-primary hover:underline font-medium">
                    Explore lessons without signing in
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}