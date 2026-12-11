import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { DocPoolMark } from './StoryNav';

export function Scene09Closing() {
  const shouldReduceMotion = useReducedMotion();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#F8F9FA]">
      {/* SCENE 09 — THE FINAL MESSAGE */}
      <section className="py-24 lg:py-36 border-b border-[#E8EAED]">
        <div className="max-w-[920px] mx-auto px-6 text-center">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-7"
          >
            <h2 className="text-[clamp(2.25rem,4.2vw,3.6rem)] font-medium tracking-[-0.03em] leading-[1.08] text-[#202124] [text-wrap:balance]">
              Ship document workflows without the infrastructure headache.
            </h2>

            <p className="text-[17px] sm:text-[18px] leading-[1.65] text-[#5F6368] max-w-xl mx-auto">
              Create a developer account, grab an API key, and serve contracts, spreadsheets, and
              reports in any format.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-[14px] font-medium text-white bg-[#1A73E8] hover:bg-[#1765CC] hover:shadow-[0_1px_2px_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)] rounded-full transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                Sign up
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/signin"
                className="inline-flex items-center justify-center px-6 py-3 text-[14px] font-medium text-[#1A73E8] bg-white border border-[#DADCE0] hover:bg-[#F8F9FA] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
              >
                Sign in
              </Link>
            </div>
          </motion.div>

          {/* Brand Signature */}
          <div className="mt-20 pt-14 border-t border-[#DADCE0] flex flex-col items-center">
            <div className="inline-flex items-center gap-2.5">
              <DocPoolMark size={20} />
              <p className="text-[18px] font-medium tracking-[0.14em] text-[#202124]">DOCPOOL</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Google-Style Minimal Footer */}
      <footer className="bg-white py-10">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-[13px] text-[#5F6368]">
          <div className="flex items-center gap-2.5">
            <span className="font-medium text-[#202124]">DocPool</span>
            <span aria-hidden="true">·</span>
            <span>Document infrastructure for developers and businesses</span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('developers')}
              className="hover:text-[#202124] transition-colors cursor-pointer"
            >
              Developers
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('platform')}
              className="hover:text-[#202124] transition-colors cursor-pointer"
            >
              Platform
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('businesses')}
              className="hover:text-[#202124] transition-colors cursor-pointer"
            >
              Formats
            </button>
            <Link to="/docs" className="hover:text-[#202124] transition-colors">
              Docs
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('pricing')}
              className="hover:text-[#202124] transition-colors cursor-pointer"
            >
              Pricing
            </button>
            <Link to="/dashboard" className="hover:text-[#202124] transition-colors">
              Console
            </Link>
            <Link to="/signin" className="hover:text-[#202124] transition-colors">
              Sign in
            </Link>
            <Link to="/signup" className="hover:text-[#202124] transition-colors">
              Sign up
            </Link>
          </nav>

          <span>© {new Date().getFullYear()} DocPool Inc.</span>
        </div>
      </footer>
    </div>
  );
}
