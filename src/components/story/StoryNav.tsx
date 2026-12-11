import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export function DocPoolMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="3" y="3" width="8.5" height="8.5" rx="2.5" fill="#4285F4" />
      <rect x="12.5" y="3" width="8.5" height="8.5" rx="2.5" fill="#EA4335" />
      <rect x="3" y="12.5" width="8.5" height="8.5" rx="2.5" fill="#FBBC04" />
      <rect x="12.5" y="12.5" width="8.5" height="8.5" rx="2.5" fill="#34A853" />
    </svg>
  );
}

export function StoryNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isDocs = location.pathname === '/docs';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchorClick = (id: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-white transition-shadow duration-200 ${
        scrolled
          ? 'shadow-[0_1px_2px_rgba(60,64,67,0.16),0_2px_6px_2px_rgba(60,64,67,0.08)]'
          : 'border-b border-[#E8EAED]'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Google-inspired Single-Line Brand Lockup */}
        <Link
          to="/"
          onClick={handleBrandClick}
          className="inline-flex items-center gap-2.5 text-[20px] font-medium tracking-[-0.02em] text-[#202124] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] rounded-md"
        >
          <DocPoolMark size={22} />
          <span>DocPool</span>
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#5F6368]"
        >
          <button
            type="button"
            onClick={() => handleAnchorClick('developers')}
            className="py-1 hover:text-[#202124] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-[#1A73E8]"
          >
            Developers
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('platform')}
            className="py-1 hover:text-[#202124] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-[#1A73E8]"
          >
            Platform
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('businesses')}
            className="py-1 hover:text-[#202124] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-[#1A73E8]"
          >
            Formats
          </button>
          <Link
            to="/docs"
            aria-current={isDocs ? 'page' : undefined}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:text-[#1A73E8] ${
              isDocs ? 'text-[#1A73E8]' : 'hover:text-[#202124]'
            }`}
          >
            Docs
          </Link>
          <button
            type="button"
            onClick={() => handleAnchorClick('pricing')}
            className="py-1 hover:text-[#202124] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-[#1A73E8]"
          >
            Pricing
          </button>
        </nav>

        {/* Zone 3: Material 3 Sign in & Sign up CTAs + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/signin"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-[14px] font-medium text-[#1A73E8] hover:bg-[#F1F3F4] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
          >
            Sign in
          </Link>

          <Link
            to="/signup"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-[14px] font-medium text-white bg-[#1A73E8] hover:bg-[#1765CC] hover:shadow-[0_1px_2px_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)] rounded-full transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
          >
            Sign up
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#3C4043] hover:bg-[#F1F3F4] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-white border-b border-[#DADCE0] px-6 py-5"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2 text-[15px] font-medium text-[#3C4043]">
              <button
                type="button"
                onClick={() => handleAnchorClick('developers')}
                className="text-left py-2.5 px-3 rounded-lg hover:bg-[#F1F3F4] transition-colors cursor-pointer"
              >
                Developers
              </button>
              <button
                type="button"
                onClick={() => handleAnchorClick('platform')}
                className="text-left py-2.5 px-3 rounded-lg hover:bg-[#F1F3F4] transition-colors cursor-pointer"
              >
                Platform
              </button>
              <button
                type="button"
                onClick={() => handleAnchorClick('businesses')}
                className="text-left py-2.5 px-3 rounded-lg hover:bg-[#F1F3F4] transition-colors cursor-pointer"
              >
                Formats
              </button>
              <Link
                to="/docs"
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-3 rounded-lg hover:bg-[#F1F3F4] transition-colors"
              >
                Docs
              </Link>
              <button
                type="button"
                onClick={() => handleAnchorClick('pricing')}
                className="text-left py-2.5 px-3 rounded-lg hover:bg-[#F1F3F4] transition-colors cursor-pointer"
              >
                Pricing
              </button>
              <div className="pt-3 mt-2 border-t border-[#E8EAED] flex items-center gap-3 px-3">
                <Link
                  to="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#1A73E8] border border-[#DADCE0] hover:bg-[#F8F9FA] rounded-full transition-colors whitespace-nowrap"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center px-5 py-2 text-sm font-medium text-white bg-[#1A73E8] hover:bg-[#1765CC] rounded-full transition-colors whitespace-nowrap"
                >
                  Sign up
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
