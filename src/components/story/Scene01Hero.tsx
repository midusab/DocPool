import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { DocPoolPrism3D, PrismSourceConfig } from '../three/DocPoolPrism3D';

interface HeroExample extends PrismSourceConfig {
  assetId: string;
}

const HERO_EXAMPLES: HeroExample[] = [
  {
    id: 'docx',
    label: 'DOCX',
    filename: 'master-agreement.docx',
    assetId: 'asset_8f29c10',
    accent: '#4285F4',
    outputs: [
      { format: 'PDF', accent: '#EA4335' },
      { format: 'HTML', accent: '#1A73E8' },
      { format: 'TXT', accent: '#5F6368' },
      { format: 'JSON', accent: '#34A853' },
    ],
  },
  {
    id: 'pdf',
    label: 'PDF',
    filename: 'q4-audit-statement.pdf',
    assetId: 'asset_7c05e41',
    accent: '#EA4335',
    outputs: [
      { format: 'TXT', accent: '#5F6368' },
      { format: 'JSON', accent: '#34A853' },
      { format: 'HTML', accent: '#1A73E8' },
      { format: 'IMG', accent: '#F9AB00' },
    ],
  },
  {
    id: 'xlsx',
    label: 'XLSX',
    filename: 'quarterly-ledger.xlsx',
    assetId: 'asset_3d14a92',
    accent: '#34A853',
    outputs: [
      { format: 'CSV', accent: '#1A73E8' },
      { format: 'JSON', accent: '#34A853' },
      { format: 'PDF', accent: '#EA4335' },
      { format: 'HTML', accent: '#F9AB00' },
    ],
  },
  {
    id: 'pptx',
    label: 'PPTX',
    filename: 'client-proposal.pptx',
    assetId: 'asset_6a42b18',
    accent: '#F9AB00',
    outputs: [
      { format: 'PDF', accent: '#EA4335' },
      { format: 'HTML', accent: '#1A73E8' },
      { format: 'IMG', accent: '#F9AB00' },
      { format: 'TXT', accent: '#5F6368' },
    ],
  },
];

export function Scene01Hero() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>('docx');

  const current = HERO_EXAMPLES.find((item) => item.id === selectedId) ?? HERO_EXAMPLES[0];

  const scrollToDemo = () => {
    const el = document.getElementById('demo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="top"
      className="relative bg-white border-b border-[#E8EAED] overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Editorial Narrative Column */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-7"
          >
            <h1 className="text-[clamp(2.5rem,4.4vw,3.9rem)] font-medium tracking-[-0.03em] leading-[1.08] text-[#202124] [text-wrap:balance]">
              Upload once. Access in any format
            </h1>

            <p className="text-[17px] sm:text-[18px] leading-[1.65] text-[#5F6368] max-w-[48ch]">
              Built for developers and document-driven businesses. Store contracts, invoices,
              spreadsheets, and reports once — then serve clean PDF, HTML, CSV, text, or JSON across
              every application and team.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={scrollToDemo}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-[14px] font-medium text-white bg-[#1A73E8] hover:bg-[#1765CC] hover:shadow-[0_1px_2px_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)] rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                Explore the platform
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                to="/docs"
                className="inline-flex items-center justify-center px-6 py-3 text-[14px] font-medium text-[#1A73E8] bg-white border border-[#DADCE0] hover:bg-[#F8F9FA] hover:border-[#D2E3FC] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
              >
                Read the documentation
              </Link>
            </div>
          </motion.div>

          {/* Interactive Three.js Studio Stage */}
          <div className="lg:col-span-7">
            <div className="bg-[#F8F9FA] border border-[#E8EAED] rounded-[28px] p-5 sm:p-6 space-y-4">
              {/* Clean File Type Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="text-[13px] text-[#5F6368]">
                  <span className="font-medium text-[#202124]">{current.filename}</span>
                  <span className="mx-2 text-[#DADCE0]">·</span>
                  <span className="text-[#1A73E8] font-medium">{current.assetId}</span>
                </div>

                <div
                  role="tablist"
                  aria-label="Choose a sample file type"
                  className="inline-flex items-center gap-1 p-1 bg-white border border-[#DADCE0] rounded-full"
                >
                  {HERO_EXAMPLES.map((item) => {
                    const active = item.id === current.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedId(item.id)}
                        className={`px-3.5 py-1 text-[12px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#1A73E8] text-white'
                            : 'text-[#5F6368] hover:text-[#202124]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Unobstructed 3D Prism Viewport */}
              <DocPoolPrism3D source={current} reducedMotion={Boolean(shouldReduceMotion)} />

              {/* Clean Footer Summary */}
              <div className="px-1 pt-2 border-t border-[#E8EAED] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5F6368]">
                <span>
                  Outputs: {current.outputs.map((o) => o.format).join(' · ')}
                </span>
                <span>Move pointer to inspect</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
