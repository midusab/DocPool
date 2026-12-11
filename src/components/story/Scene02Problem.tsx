import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface FrictionStage {
  id: string;
  stage: string;
  obstacle: string;
  detail: string;
  system: string;
}

const FRICTION_STAGES: FrictionStage[] = [
  {
    id: 'upload',
    stage: 'Upload',
    obstacle: 'Duplicate copies',
    detail:
      'The same contract, invoice, or report gets uploaded separately into client portals, CRM records, and internal drives from day one.',
    system: 'Client Portal & CRM',
  },
  {
    id: 'storage',
    stage: 'Storage',
    obstacle: 'Fragmented records',
    detail:
      'Signed originals live in one cloud bucket while exported PDFs, spreadsheet extracts, and backups drift across unlinked folders.',
    system: 'Shared Drives & Buckets',
  },
  {
    id: 'conversion',
    stage: 'Conversion',
    obstacle: 'Broken formatting',
    detail:
      'Engineering teams maintain brittle office-converter workers and headless scripts that break on tables, legal clauses, and multi-sheet ledgers.',
    system: 'Custom Worker Scripts',
  },
  {
    id: 'review',
    stage: 'Review & export',
    obstacle: 'Outdated revisions',
    detail:
      'Operations and finance teams email static exports or raw storage links that expire, leak access, or point to stale versions.',
    system: 'Email & Static Links',
  },
  {
    id: 'downstream',
    stage: 'Downstream apps',
    obstacle: 'Repeated integrations',
    detail:
      'Every time billing, search indexing, compliance review, or a customer portal needs the same document, developers rewrite parsing and auth.',
    system: 'ERP, Billing & Search',
  },
  {
    id: 'archive',
    stage: 'Re-upload',
    obstacle: 'Lost audit trail',
    detail:
      'Converted copies are re-uploaded into downstream systems under new filenames, breaking provenance back to the original document.',
    system: 'Compliance & Archive',
  },
];

export function Scene02Problem() {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  });

  const progressScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-24 lg:py-32">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Scene Intro */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl space-y-5"
        >
          <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.025em] leading-[1.12] text-[#202124] [text-wrap:balance]">
            One business document. Too many broken workflows.
          </h2>
          <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#5F6368]">
            Follow a single contract, invoice, or financial report across a growing company. Every
            handoff between teams and software introduces duplicate copies, manual exports, and
            fragile code.
          </p>
        </motion.div>

        {/* Disconnected Pipeline Chain Summary */}
        <div className="mt-12 pb-6 border-b border-[#DADCE0] overflow-x-auto">
          <div className="flex items-center gap-3 text-[14px] text-[#5F6368] whitespace-nowrap min-w-max">
            <span className="font-medium text-[#202124]">Upload</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Storage</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Conversion</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Review &amp; export</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Downstream apps</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Re-upload</span>
          </div>
        </div>

        {/* Scroll-Triggered Friction Narrative */}
        <div ref={containerRef} className="relative mt-12">
          {/* Vertical Scroll Track */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-2 top-4 bottom-4 w-[2px] bg-[#E8EAED]"
          >
            <motion.div
              style={{
                scaleY: shouldReduceMotion ? 1 : progressScale,
                transformOrigin: 'top',
              }}
              className="w-full h-full bg-[#1A73E8]"
            />
          </div>

          <ul className="space-y-4">
            {FRICTION_STAGES.map((item, index) => (
              <motion.li
                key={item.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.5,
                  delay: shouldReduceMotion ? 0 : Math.min(index * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative md:pl-10"
              >
                {/* Stage Row Surface */}
                <div className="bg-white border border-[#DADCE0] rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
                  <div className="lg:col-span-3 space-y-1">
                    <h3 className="text-[16px] font-medium text-[#202124]">{item.stage}</h3>
                    <p className="text-[13px] text-[#5F6368]">{item.system}</p>
                  </div>

                  <div className="lg:col-span-3">
                    <p className="text-[12px] text-[#5F6368]">Friction introduced</p>
                    <p className="mt-1 text-[14px] font-medium text-[#D93025]">{item.obstacle}</p>
                  </div>

                  <div className="lg:col-span-6">
                    <p className="text-[14px] leading-[1.65] text-[#5F6368]">{item.detail}</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Closing Statement */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 pt-10 border-t border-[#DADCE0] max-w-3xl"
        >
          <p className="text-[22px] sm:text-[26px] font-medium tracking-[-0.02em] leading-snug text-[#202124] [text-wrap:balance]">
            Managing business documents shouldn&apos;t require custom glue code for every team and
            application.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
