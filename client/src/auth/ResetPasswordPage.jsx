import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  ArrowLeft,
  LockKeyhole,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';

import AuthLayout from './authLayout';
import { ThemeToggle } from '../components/themeToggle';
import { Button, Card, Input, Label } from '../components/ui/primitives';
import api from '../utils/api';

export default function ResetPasswordPage() {
  const { token } = useParams();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await api.post(
        `/auth/reset-password/${encodeURIComponent(token)}`,
        { password }
      );

      setCompleted(true);
      setPassword('');
      setConfirmPassword('');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to reset your password. The link may have expired.'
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

            {!completed ? (
              <>
                <div className="mb-8 text-center">

                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    <LockKeyhole size={26} />
                  </div>

                  <h1 className="font-display text-3xl font-bold">
                    Create a new password
                  </h1>

                  <p className="mt-3 text-sm text-muted-foreground">
                    Choose a new password for your Noted account.
                  </p>

                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                  {error && (
                    <div
                      role="alert"
                      className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                    >
                      <AlertCircle size={17} className="shrink-0" />
                      {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="new-password">New password</Label>

                    <div className="relative">
                      <LockKeyhole
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />

                      <Input
                        id="new-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        autoComplete="new-password"
                        minLength={8}
                        disabled={loading}
                        className="pl-10 pr-12"
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">
                      Confirm new password
                    </Label>

                    <Input
                      id="confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Enter your new password again"
                      autoComplete="new-password"
                      disabled={loading}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-12 w-full bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-950 dark:text-white"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Updating password...
                      </>
                    ) : (
                      'Reset password'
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
                  Password updated!
                </h1>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Your password has been changed successfully.
                  You can now sign in using your new password.
                </p>

                <Link to="/login">
                  <Button className="mt-7 h-12 w-full bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-950 dark:text-white">
                    Continue to login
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