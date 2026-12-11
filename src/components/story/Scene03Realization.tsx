import { useState } from 'react';
import { ArrowDown, FileCheck2, FileSpreadsheet, FileText } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DocPoolMark } from './StoryNav';

interface RealizationSample {
  id: string;
  filename: string;
  assetId: string;
  accent: string;
  icon: typeof FileText;
  representations: { format: string; summary: string; accent: string }[];
}

const REALIZATION_SAMPLES: RealizationSample[] = [
  {
    id: 'docx',
    filename: 'master-agreement.docx',
    assetId: 'asset_8f29c10',
    accent: '#4285F4',
    icon: FileText,
    representations: [
      { format: 'PDF', summary: 'Print-accurate archive ready for signing and client delivery.', accent: '#EA4335' },
      { format: 'HTML', summary: 'Clean web view ready to embed inside customer portals.', accent: '#1A73E8' },
      { format: 'TXT', summary: 'Full extracted text ready for legal search and compliance.', accent: '#5F6368' },
      { format: 'JSON', summary: 'Structured clauses, headings, and tables for your API.', accent: '#34A853' },
    ],
  },
  {
    id: 'xlsx',
    filename: 'quarterly-ledger.xlsx',
    assetId: 'asset_3d14a92',
    accent: '#34A853',
    icon: FileSpreadsheet,
    representations: [
      { format: 'JSON', summary: 'Typed line items ready for ERP sync and internal APIs.', accent: '#34A853' },
      { format: 'CSV', summary: 'Normalized spreadsheet export for finance pipelines.', accent: '#1A73E8' },
      { format: 'PDF', summary: 'Formatted financial summary ready for board review.', accent: '#EA4335' },
      { format: 'HTML', summary: 'Inspectable browser table without needing Excel.', accent: '#F9AB00' },
    ],
  },
  {
    id: 'pdf',
    filename: 'vendor-invoice.pdf',
    assetId: 'asset_7c05e41',
    accent: '#EA4335',
    icon: FileCheck2,
    representations: [
      { format: 'JSON', summary: 'Structured invoice metadata and line items for backends.', accent: '#34A853' },
      { format: 'TXT', summary: 'Searchable plain text for audit trails and indexing.', accent: '#5F6368' },
      { format: 'HTML', summary: 'Responsive preview for accounting and approval portals.', accent: '#1A73E8' },
      { format: 'Page Previews', summary: 'Crisp WebP page images for fast document lists.', accent: '#F9AB00' },
    ],
  },
];

export function Scene03Realization() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedSampleId, setSelectedSampleId] = useState<string>('docx');
  const [selectedFormatIndex, setSelectedFormatIndex] = useState<number>(0);

  const sample =
    REALIZATION_SAMPLES.find((item) => item.id === selectedSampleId) ?? REALIZATION_SAMPLES[0];
  const activeRep = sample.representations[selectedFormatIndex] ?? sample.representations[0];
  const SourceIcon = sample.icon;

  const handleSelectSample = (id: string) => {
    setSelectedSampleId(id);
    setSelectedFormatIndex(0);
  };

  return (
    <section className="bg-white border-b border-[#E8EAED] py-24 lg:py-32">
      <div className="max-w-[1280px] mx-auto px-6">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto space-y-5"
        >
          <h2 className="text-[clamp(2.1rem,4vw,3.4rem)] font-medium tracking-[-0.025em] leading-[1.1] text-[#202124] [text-wrap:balance]">
            What if you only had to upload once?
          </h2>
          <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#5F6368]">
            One business document enters DocPool, receives a permanent identity, and delivers every
            format your teams, customer portals, and APIs need.
          </p>
        </motion.div>

        {/* Source Switcher */}
        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label="Choose a source file"
            className="inline-flex flex-wrap items-center justify-center gap-1 p-1 bg-[#F1F3F4] rounded-full"
          >
            {REALIZATION_SAMPLES.map((item) => {
              const active = item.id === sample.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectSample(item.id)}
                  className={`px-4 py-2 text-[13px] font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#1A73E8] shadow-[0_1px_2px_rgba(60,64,67,0.16)]'
                      : 'text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  {item.filename}
                </button>
              );
            })}
          </div>
        </div>

        {/* Simple Centered Diagram */}
        <div className="mt-10 max-w-3xl mx-auto bg-[#F8F9FA] border border-[#E8EAED] rounded-[28px] p-6 sm:p-10 flex flex-col items-center">
          {/* Source File */}
          <div className="w-full max-w-sm bg-white border border-[#DADCE0] rounded-2xl px-5 py-4 flex items-center justify-center gap-3">
            <SourceIcon className="w-5 h-5 shrink-0" style={{ color: sample.accent }} />
            <span className="text-[15px] font-medium text-[#202124] truncate">
              {sample.filename}
            </span>
          </div>

          <ArrowDown className="w-4 h-4 text-[#1A73E8] my-3" aria-hidden="true" />

          {/* Permanent Asset ID */}
          <div className="w-full max-w-sm bg-[#E8F0FE] border border-[#D2E3FC] rounded-2xl px-6 py-4 text-center">
            <div className="inline-flex items-center gap-2 text-[12px] font-medium text-[#1967D2]">
              <DocPoolMark size={14} />
              <span>Permanent identity</span>
            </div>
            <p className="mt-1 text-[22px] font-medium text-[#202124]">{sample.assetId}</p>
          </div>

          <ArrowDown className="w-4 h-4 text-[#1A73E8] my-3" aria-hidden="true" />

          {/* Format Buttons */}
          <div
            role="tablist"
            aria-label="Inspect available formats"
            className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            {sample.representations.map((rep, idx) => {
              const isSelected = idx === selectedFormatIndex;
              return (
                <button
                  key={rep.format}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedFormatIndex(idx)}
                  className={`rounded-2xl border px-4 py-3.5 text-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                    isSelected
                      ? 'bg-white border-[#1A73E8] shadow-[0_1px_3px_rgba(26,115,232,0.16)]'
                      : 'bg-white border-[#DADCE0] hover:border-[#BDC1C6]'
                  }`}
                >
                  <span
                    className="text-[15px] font-medium"
                    style={{ color: isSelected ? rep.accent : '#202124' }}
                  >
                    {rep.format}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Simple One-Line Description */}
          <AnimatePresence mode="wait">
            <motion.p
              key={`${sample.id}-${activeRep.format}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="mt-6 text-center text-[14px] text-[#5F6368]"
            >
              <span className="font-medium text-[#202124]">{activeRep.format}:</span>{' '}
              {activeRep.summary}
            </motion.p>
          </AnimatePresence>
        </div>

        <p className="mt-10 text-center text-[18px] sm:text-[20px] font-medium text-[#202124] tracking-[-0.015em]">
          One original. One persistent identity. Multiple ways to use it.
        </p>
      </div>
    </section>
  );
}
