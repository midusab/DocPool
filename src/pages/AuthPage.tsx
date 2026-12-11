import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../context/FileBridgeContext';
import { DocPoolMark } from '../components/story/StoryNav';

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
        ? 'Signed in to DocPool'
        : 'Workspace created'
    );
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#202124]">
      {/* Left Brand Column */}
      <div className="hidden w-[44%] flex-col justify-between bg-white border-r border-[#E8EAED] p-12 lg:flex">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-[20px] font-medium tracking-[-0.02em] text-[#202124] whitespace-nowrap shrink-0 w-fit"
        >
          <DocPoolMark size={22} />
          <span>DocPool</span>
        </Link>

        <div className="max-w-md space-y-5">
          <h1 className="text-[36px] font-medium leading-[1.12] tracking-[-0.03em] text-[#202124] [text-wrap:balance]">
            Upload once. Access in any format
          </h1>
          <p className="text-[15px] leading-[1.65] text-[#5F6368]">
            Store contracts, invoices, spreadsheets, and business reports under permanent asset
            IDs — with on-demand PDF, HTML, CSV, text, and JSON delivery via REST APIs and signed
            URLs.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[13px] text-[#5F6368]">
          <ShieldCheck className="h-4 w-4 text-[#1A73E8] shrink-0" />
          <span>SOC 2 Type II · AES-256 encryption · Scoped signed URLs</span>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2.5 text-[18px] font-medium tracking-[-0.02em] text-[#202124] lg:hidden"
          >
            <DocPoolMark size={20} />
            <span>DocPool</span>
          </Link>

          <div className="mb-7">
            <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[#202124]">
              {mode === 'signin'
                ? 'Sign in to DocPool'
                : 'Sign up for DocPool'}
            </h2>
            <p className="mt-1.5 text-[14px] text-[#5F6368]">
              {mode === 'signin'
                ? 'Access your documents, conversions, and API keys.'
                : 'Create a workspace for your engineering or document team.'}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[24px] border border-[#DADCE0] bg-white p-7"
          >
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-[13px] font-medium text-[#3C4043]"
                >
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Vance"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#DADCE0] bg-white px-3.5 text-[14px] text-[#202124] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/15"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-[13px] font-medium text-[#3C4043]"
              >
                Work email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#DADCE0] bg-white px-3.5 text-[14px] text-[#202124] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/15"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[13px] font-medium text-[#3C4043]"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#DADCE0] bg-white px-3.5 text-[14px] text-[#202124] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/15"
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#1765CC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
            >
              <span>{mode === 'signin' ? 'Sign in' : 'Sign up'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-[13px] text-[#5F6368]">
            {mode === 'signin' ? (
              <>
                New to DocPool?{' '}
                <Link
                  to="/signup"
                  className="font-medium text-[#1A73E8] hover:text-[#1765CC]"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link
                  to="/signin"
                  className="font-medium text-[#1A73E8] hover:text-[#1765CC]"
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
