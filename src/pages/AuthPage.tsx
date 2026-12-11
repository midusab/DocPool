import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import { Button } from '../components/ui/Button';

interface AuthPageProps {
  mode: 'signin' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const { signIn } = useFileBridge();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('elena@acme-platform.io');
  const [password, setPassword] = useState('••••••••••••');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your work email');
      return;
    }
    signIn(email.trim(), name.trim() || undefined);
    toast.success(
      mode === 'signin'
        ? 'Signed in to Acme Production'
        : 'Workspace account provisioned'
    );
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0B172A]">
      {/* Left Enterprise Brand Column */}
      <div className="hidden w-[44%] flex-col justify-between bg-[#0B172A] p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 7.5C4 6.12 5.12 5 6.5 5H17.5C18.88 5 20 6.12 20 7.5V9.5H4V7.5Z"
                fill="#1E90FF"
              />
              <path
                d="M4 12.5H20V16.5C20 17.88 18.88 19 17.5 19H6.5C5.12 19 4 17.88 4 16.5V12.5Z"
                stroke="white"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          <span className="text-base font-semibold tracking-tight">DocPool</span>
        </div>

        <div className="max-w-md space-y-4">
          <p className="font-mono text-xs text-[#1E90FF]">
            Universal File Infrastructure
          </p>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">
            Upload once. Access in any format
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Store canonical PDF, Office, Markdown, dataset, and video files under
            permanent asset IDs—with on-demand format conversion and HMAC-signed
            REST delivery.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-[#1E90FF]" />
          <span>SOC 2 Type II · AES-256-GCM · Multi-region edge delivery</span>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-[#0B172A]">
              {mode === 'signin'
                ? 'Sign in to DocPool'
                : 'Create your workspace'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {mode === 'signin'
                ? 'Access your assets, conversion pipelines, and API keys.'
                : 'Provision a developer workspace in seconds.'}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
          >
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Vance"
                  className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-[#0B172A] focus:border-[#1E90FF] focus:outline-none focus:ring-2 focus:ring-[#1E90FF]/15"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-slate-700"
              >
                Work Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-[#0B172A] focus:border-[#1E90FF] focus:outline-none focus:ring-2 focus:ring-[#1E90FF]/15"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-slate-700"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-[#0B172A] focus:border-[#1E90FF] focus:outline-none focus:ring-2 focus:ring-[#1E90FF]/15"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full" size="lg">
              <span>
                {mode === 'signin' ? 'Sign In to Console' : 'Create Workspace'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            {mode === 'signin' ? (
              <>
                New to DocPool?{' '}
                <Link
                  to="/register"
                  className="font-medium text-[#1E90FF] hover:text-[#1076DB]"
                >
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have a workspace?{' '}
                <Link
                  to="/signin"
                  className="font-medium text-[#1E90FF] hover:text-[#1076DB]"
                >
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
