import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

import AuthLayout from './authLayout';
import { ThemeToggle } from '../components/themeToggle';
import { Button, Card, Input, Label } from '../components/ui/primitives';
import api from '../utils/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await api.post('/auth/forgot-password', {
        email: normalizedEmail,
      });

      setSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-1 flex-col p-5 sm:p-6 md:p-12">

        <div className="mb-8 flex justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to login
          </Link>

          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center">

          <Card className="w-full rounded-3xl p-6 shadow-soft sm:p-9">

            {!submitted ? (
              <>
                <div className="mb-8 text-center">

                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    <Mail size={26} />
                  </div>

                  <h1 className="font-display text-3xl font-bold tracking-tight">
                    Forgot password?
                  </h1>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Enter the email address associated with your Noted
                    account. We'll send instructions to reset your password.
                  </p>

                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                  {error && (
                    <div
                      role="alert"
                      className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                    >
                      <AlertCircle size={17} />
                      {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="reset-email">Email address</Label>

                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />

                      <Input
                        id="reset-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        autoCapitalize="none"
                        disabled={loading}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-12 w-full bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-950 dark:text-white"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Send reset instructions'
                    )}
                  </Button>

                </form>
              </>
            ) : (
              <div className="py-5 text-center">

                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 text-green-600">
                  <CheckCircle2 size={28} />
                </div>

                <h1 className="font-display text-2xl font-bold">
                  Check your email
                </h1>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  If an account exists with that email address,
                  password reset instructions will be sent.
                </p>

                <p className="mt-4 break-all text-sm font-semibold">
                  {email}
                </p>

                <Link to="/login">
                  <Button className="mt-7 h-12 w-full bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-950 dark:text-white">
                    Back to login
                  </Button>
                </Link>

              </div>
            )}

          </Card>

        </div>
      </div>
    </AuthLayout>
  );
}