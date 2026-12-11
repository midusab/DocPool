import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FileSpreadsheet,
  FileText,
  Presentation,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

interface DomainTrack {
  id: 'contracts' | 'financial' | 'decks';
  label: string;
  headline: string;
  summary: string;
  accent: string;
  sources: string[];
  outputs: { format: string; note: string }[];
  exampleAsset: string;
  icon: typeof FileText;
}

const DOMAIN_TRACKS: DomainTrack[] = [
  {
    id: 'contracts',
    label: 'Contracts & Docs',
    headline: 'DOCX, PDF, RTF and Markdown documents',
    summary:
      'Preserve legal clauses, signatures, page layout, and typography while serving archival PDFs, customer portal HTML, searchable plain text, or structured JSON on demand.',
    accent: '#4285F4',
    sources: ['DOCX', 'PDF', 'RTF', 'Markdown', 'ODT'],
    outputs: [
      { format: 'PDF', note: 'Print-accurate archival & signing copy' },
      { format: 'HTML', note: 'Responsive client & review portal embeds' },
      { format: 'TXT', note: 'Full-text search & compliance indexing' },
      { format: 'JSON', note: 'Structured clauses, headings & tables' },
    ],
    exampleAsset: 'master-agreement.docx → PDF · HTML · TXT · JSON',
    icon: FileText,
  },
  {
    id: 'financial',
    label: 'Spreadsheets & Ledgers',
    headline: 'XLSX, CSV and financial statements',
    summary:
      'Ingest multi-sheet workbooks, vendor invoices, and operational exports once, then deliver normalized JSON payloads, clean CSV feeds, or formatted executive PDFs.',
    accent: '#34A853',
    sources: ['XLSX', 'CSV', 'TSV', 'Financial PDFs'],
    outputs: [
      { format: 'JSON', note: 'Typed line items for ERP & billing APIs' },
      { format: 'CSV', note: 'Normalized RFC-4180 accounting exports' },
      { format: 'PDF', note: 'Board-ready financial summary snapshots' },
      { format: 'HTML', note: 'Inspectable browser tables without Excel' },
    ],
    exampleAsset: 'quarterly-ledger.xlsx → JSON · CSV · PDF · HTML',
    icon: FileSpreadsheet,
  },
  {
    id: 'decks',
    label: 'Decks & Proposals',
    headline: 'PPTX, board packs and client proposals',
    summary:
      'Keep pitch decks, compliance briefings, and customer proposals under one permanent ID while generating lightweight PDFs, crisp slide previews, and searchable transcripts.',
    accent: '#F9AB00',
    sources: ['PPTX', 'ODP', 'Slide PDFs', 'Proposals'],
    outputs: [
      { format: 'PDF', note: 'Clean client-shareable slide handouts' },
      { format: 'Page Previews', note: 'Crisp WebP slide thumbnails for portals' },
      { format: 'HTML', note: 'Fast browser-native presentation views' },
      { format: 'TXT', note: 'Slide copy & speaker notes for search' },
    ],
    exampleAsset: 'client-proposal.pptx → PDF · Page Previews · HTML · TXT',
    icon: Presentation,
  },
];

export function Scene07Possibilities() {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);

  const selectTrack = (index: number) => {
    const clamped = Math.max(0, Math.min(DOMAIN_TRACKS.length - 1, index));
    setActiveIndex(clamped);

    if (railRef.current) {
      const child = railRef.current.children[clamped] as HTMLElement | undefined;
      if (child) {
        child.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          inline: 'start',
          block: 'nearest',
        });
      }
    }
  };

  return (
    <section
      id="businesses"
      className="bg-white border-b border-[#E8EAED] py-24 lg:py-32 overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Heading + Horizontal Controls */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl space-y-4">
            <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.025em] leading-[1.12] text-[#202124] [text-wrap:balance]">
              Every business document. One consistent API.
            </h2>
            <p className="text-[16px] text-[#5F6368] leading-[1.65]">
              Whether your organization handles legal contracts, financial spreadsheets, or client
              proposals, DocPool standardizes every document format behind one architecture.
            </p>
          </div>

          {/* Interactive Domain Switcher & Circular Arrow Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Explore asset domains"
              className="inline-flex items-center p-1 bg-[#F1F3F4] rounded-full"
            >
              {DOMAIN_TRACKS.map((track, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectTrack(idx)}
                    className={`px-4 py-1.5 text-[13px] font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#1A73E8] shadow-[0_1px_2px_rgba(60,64,67,0.16)]'
                        : 'text-[#5F6368] hover:text-[#202124]'
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous domain"
                disabled={activeIndex === 0}
                onClick={() => selectTrack(activeIndex - 1)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#DADCE0] text-[#3C4043] hover:bg-[#F1F3F4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next domain"
                disabled={activeIndex === DOMAIN_TRACKS.length - 1}
                onClick={() => selectTrack(activeIndex + 1)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#DADCE0] text-[#3C4043] hover:bg-[#F1F3F4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Horizontally Interactive Showcase Track */}
        <div
          ref={railRef}
          className="mt-12 flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-1 px-1"
        >
          {DOMAIN_TRACKS.map((track, idx) => {
            const Icon = track.icon;
            const isActive = idx === activeIndex;

            return (
              <motion.article
                key={track.id}
                onClick={() => setActiveIndex(idx)}
                animate={{ opacity: isActive ? 1 : 0.85 }}
                transition={{ duration: 0.25 }}
                className={`snap-start shrink-0 w-[90%] sm:w-[82%] lg:w-[74%] rounded-[28px] border p-6 sm:p-8 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F8F9FA] border-[#D2E3FC]'
                    : 'bg-[#F8F9FA]/70 border-[#E8EAED] hover:border-[#DADCE0]'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left: Domain Philosophy & Supported Inputs */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="flex items-center gap-2.5 text-[13px] font-medium">
                      <Icon
                        className="w-4 h-4 shrink-0"
                        style={{ color: track.accent }}
                      />
                      <span style={{ color: track.accent }}>{track.label}</span>
                    </div>

                    <h3 className="text-[22px] sm:text-[26px] font-medium tracking-[-0.02em] leading-snug text-[#202124]">
                      {track.headline}
                    </h3>

                    <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#5F6368]">
                      {track.summary}
                    </p>

                    <div className="pt-4 border-t border-[#E8EAED] space-y-2">
                      <p className="text-[12px] font-medium text-[#5F6368]">
                        Supported source formats
                      </p>
                      <p className="text-[13px] font-medium text-[#202124] leading-relaxed">
                        {track.sources.join(' · ')}
                      </p>
                    </div>
                  </div>

                  {/* Right: Compatible Output Matrix */}
                  <div className="lg:col-span-6 bg-white border border-[#DADCE0] rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between text-[12px] text-[#5F6368] pb-3 border-b border-[#E8EAED]">
                      <span className="font-medium text-[#202124]">Derived representations</span>
                      <span>On demand</span>
                    </div>

                    <div className="divide-y divide-[#E8EAED]">
                      {track.outputs.map((out) => (
                        <div
                          key={out.format}
                          className="py-3 first:pt-1 last:pb-1 flex items-baseline justify-between gap-4 text-[13px]"
                        >
                          <span className="font-medium text-[#202124] whitespace-nowrap shrink-0">
                            {out.format}
                          </span>
                          <span className="text-[#5F6368] text-right">{out.note}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#E8EAED] text-[12px] text-[#5F6368] truncate">
                      {track.exampleAsset}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Compatibility Note */}
        <p className="mt-6 text-[13px] text-[#5F6368]">
          Processing capabilities depend on supported source formats and conversion compatibility.
        </p>
      </div>
    </section>
  );
}
