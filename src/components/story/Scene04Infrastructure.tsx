import { useState } from 'react';
import {
  ArrowRight,
  Code2,
  Database,
  KeyRound,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

type CapabilityKey = 'store' | 'transform' | 'retrieve' | 'integrate';

interface CapabilityItem {
  id: CapabilityKey;
  title: string;
  summary: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
  accent: string;
  icon: typeof Database;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'store',
    title: 'Store',
    summary: 'Preserve original business documents.',
    detail:
      'Every uploaded contract, invoice, or workbook is checksummed, versioned, and stored immutably under a permanent Asset ID. Your source document is never overwritten or degraded.',
    metricLabel: 'Integrity model',
    metricValue: 'Immutable SHA-256 source preservation',
    accent: '#4285F4',
    icon: Database,
  },
  {
    id: 'transform',
    title: 'Transform',
    summary: 'Generate compatible document formats.',
    detail:
      'Derive clean PDF, HTML, TXT, JSON, CSV, and crisp page previews directly from the canonical source on demand — without maintaining LibreOffice or PDF worker fleets.',
    metricLabel: 'Execution model',
    metricValue: 'Deterministic document pipeline',
    accent: '#EA4335',
    icon: RefreshCw,
  },
  {
    id: 'retrieve',
    title: 'Retrieve',
    summary: 'Share documents with scoped signed URLs.',
    detail:
      'Deliver any document representation globally with short-lived cryptographic signed URLs, tenant access controls, and verifiable audit trails.',
    metricLabel: 'Access control',
    metricValue: 'Time-bound HMAC signed URLs',
    accent: '#F9AB00',
    icon: KeyRound,
  },
  {
    id: 'integrate',
    title: 'Integrate',
    summary: 'Connect business apps through REST APIs.',
    detail:
      'Use one predictable API across customer portals, CRMs, ERPs, internal tools, and webhooks so engineering and operations share one document layer.',
    metricLabel: 'Developer interface',
    metricValue: 'REST endpoints + typed SDKs + webhooks',
    accent: '#34A853',
    icon: Code2,
  },
];

export function Scene04Infrastructure() {
  const shouldReduceMotion = useReducedMotion();
  const [activeKey, setActiveKey] = useState<CapabilityKey>('store');

  const activeItem = CAPABILITIES.find((item) => item.id === activeKey) ?? CAPABILITIES[0];

  return (
    <section id="platform" className="bg-[#F8F9FA] border-b border-[#E8EAED] py-24 lg:py-32">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-5"
        >
          <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.025em] leading-[1.12] text-[#202124] [text-wrap:balance]">
            Built for developers. Trusted by document teams.
          </h2>
          <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#5F6368]">
            DocPool gives engineering teams and document-heavy businesses one layer to store
            immutable originals, convert formats reliably, and deliver files securely.
          </p>
        </motion.div>

        {/* Interactive Split Storytelling Layout */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Rail: Four Interactive Chapters */}
          <div
            role="tablist"
            aria-label="DocPool core infrastructure layers"
            className="lg:col-span-5 flex flex-col gap-2"
          >
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeKey;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveKey(item.id)}
                  className={`group p-5 rounded-2xl text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                    isActive
                      ? 'bg-white border border-[#D2E3FC] shadow-[0_1px_3px_rgba(60,64,67,0.12)]'
                      : 'bg-transparent border border-transparent hover:bg-white/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Icon
                        className="w-4 h-4 shrink-0"
                        style={{ color: isActive ? item.accent : '#80868B' }}
                      />
                      <span className="text-[18px] font-medium text-[#202124]">{item.title}</span>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                        isActive
                          ? 'text-[#1A73E8] translate-x-0.5'
                          : 'text-[#BDC1C6] group-hover:text-[#5F6368]'
                      }`}
                    />
                  </div>
                  <p className="mt-1.5 pl-7 text-[14px] font-medium text-[#3C4043]">
                    {item.summary}
                  </p>
                  {isActive && (
                    <motion.p
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-2.5 pl-7 text-[14px] leading-[1.6] text-[#5F6368]"
                    >
                      {item.detail}
                    </motion.p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Stage: Architectural Surface */}
          <div className="lg:col-span-7 bg-white border border-[#DADCE0] rounded-[28px] p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E8EAED]">
              <div className="text-[13px] text-[#5F6368]">
                <span className="font-medium" style={{ color: activeItem.accent }}>
                  {activeItem.title}
                </span>
                <span className="mx-2 text-[#DADCE0]">/</span>
                <span>{activeItem.metricLabel}</span>
              </div>
              <span className="text-[12px] text-[#5F6368]">{activeItem.metricValue}</span>
            </div>

            <div className="py-8 flex-1 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {activeKey === 'store' && (
                  <motion.div
                    key="visual-store"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="w-full max-w-lg space-y-4"
                  >
                    <div className="border border-[#DADCE0] rounded-2xl p-5 bg-[#F8F9FA]">
                      <div className="flex items-center justify-between text-[12px] text-[#5F6368]">
                        <span>Canonical Object Vault</span>
                        <span className="text-[#1A73E8] font-medium">v1 immutable</span>
                      </div>
                      <div className="mt-3 text-[18px] font-medium text-[#202124]">
                        asset_8f29c10
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-4 pt-4 border-t border-[#E8EAED] text-[13px]">
                        <div>
                          <span className="text-[#5F6368] block text-[12px]">Original document</span>
                          <span className="text-[#202124] font-medium mt-0.5 block">
                            master-agreement.docx
                          </span>
                        </div>
                        <div>
                          <span className="text-[#5F6368] block text-[12px]">Checksum</span>
                          <span className="text-[#202124] font-medium mt-0.5 block">
                            sha256:9f4b2c...81e0
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-5 py-3.5 border border-[#DADCE0] rounded-2xl text-[13px] text-[#5F6368]">
                      <span className="inline-flex items-center gap-2 font-medium text-[#202124]">
                        <ShieldCheck className="w-4 h-4 text-[#1E8E3E]" />
                        Encrypted at rest and version-locked
                      </span>
                      <span className="text-[#5F6368] tabular-nums">4.2 MB</span>
                    </div>
                  </motion.div>
                )}

                {activeKey === 'transform' && (
                  <motion.div
                    key="visual-transform"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="w-full max-w-lg space-y-5"
                  >
                    <div className="flex items-center justify-between px-5 py-3.5 bg-[#E8F0FE] border border-[#D2E3FC] rounded-2xl text-[13px]">
                      <span className="text-[#202124] font-medium">Source: asset_8f29c10 (DOCX)</span>
                      <span className="text-[#1A73E8] font-medium">Deriving 4 targets</span>
                    </div>

                    <div className="divide-y divide-[#E8EAED] border border-[#DADCE0] rounded-2xl bg-[#F8F9FA]">
                      {[
                        { fmt: 'PDF', desc: 'Paginated archival layout', time: '0.8s', color: '#EA4335' },
                        { fmt: 'HTML', desc: 'Semantic web markup', time: '0.3s', color: '#1A73E8' },
                        { fmt: 'TXT', desc: 'Clean searchable text', time: '0.1s', color: '#5F6368' },
                        { fmt: 'JSON', desc: 'Structured section graph', time: '0.4s', color: '#34A853' },
                      ].map((row) => (
                        <div
                          key={row.fmt}
                          className="px-5 py-3.5 flex items-center justify-between gap-4 text-[13px]"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="font-medium w-12"
                              style={{ color: row.color }}
                            >
                              {row.fmt}
                            </span>
                            <span className="text-[#5F6368]">{row.desc}</span>
                          </div>
                          <span className="text-[#5F6368] tabular-nums">{row.time}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeKey === 'retrieve' && (
                  <motion.div
                    key="visual-retrieve"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="w-full max-w-lg space-y-4"
                  >
                    <div className="border border-[#DADCE0] rounded-2xl p-5 bg-[#F8F9FA]">
                      <p className="text-[12px] font-medium text-[#5F6368]">
                        Scoped Signed Delivery URL
                      </p>
                      <p className="mt-2.5 text-[13px] leading-relaxed text-[#202124] break-all bg-white border border-[#DADCE0] rounded-xl p-4">
                        https://edge.docpool.dev/v1/assets/
                        <span className="text-[#1A73E8] font-medium">asset_8f29c10</span>
                        /content?format=pdf&amp;exp=1765460400&amp;sig=dp_71a9f4c2
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#5F6368]">
                        <span>Expires in 15 min</span>
                        <span aria-hidden="true">·</span>
                        <span>Read-only scope</span>
                        <span aria-hidden="true">·</span>
                        <span>Global edge cache</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeKey === 'integrate' && (
                  <motion.div
                    key="visual-integrate"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="w-full max-w-lg space-y-3 text-[13px]"
                  >
                    {[
                      {
                        method: 'POST',
                        path: '/v1/assets',
                        note: 'Upload source once',
                        color: '#1A73E8',
                      },
                      {
                        method: 'POST',
                        path: '/v1/assets/{id}/representations',
                        note: 'Trigger conversion',
                        color: '#1A73E8',
                      },
                      {
                        method: 'GET',
                        path: '/v1/assets/{id}/content?format=pdf',
                        note: 'Retrieve signed URL',
                        color: '#1E8E3E',
                      },
                      {
                        method: 'EVENT',
                        path: 'representation.completed',
                        note: 'Signed webhook delivery',
                        color: '#E37400',
                      },
                    ].map((ep) => (
                      <div
                        key={ep.path}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 border border-[#DADCE0] rounded-2xl bg-[#F8F9FA]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="font-medium w-12 shrink-0"
                            style={{ color: ep.color }}
                          >
                            {ep.method}
                          </span>
                          <span className="text-[#202124] truncate">{ep.path}</span>
                        </div>
                        <span className="text-[#5F6368] shrink-0">{ep.note}</span>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Flow Continuity Strip */}
            <div className="pt-5 border-t border-[#E8EAED] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5F6368]">
              <span>Store → Transform → Retrieve → Integrate</span>
              <span className="text-[#202124] font-medium">One unified lifecycle</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
