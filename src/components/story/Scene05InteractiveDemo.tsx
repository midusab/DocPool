import { useEffect, useRef, useState } from 'react';
import { Check, Copy, FileText, Loader2, RotateCcw, Upload } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';

type OutputFormat = 'pdf' | 'html' | 'txt' | 'json';
type DemoPhase = 'idle' | 'uploaded' | 'converting' | 'ready';

const FORMAT_OPTIONS: {
  id: OutputFormat;
  label: string;
  size: string;
  accent: string;
  note: string;
}[] = [
  {
    id: 'pdf',
    label: 'PDF',
    size: '2.8 MB',
    accent: '#EA4335',
    note: 'Archival, print-ready PDF generated from your canonical DOCX contract.',
  },
  {
    id: 'html',
    label: 'HTML',
    size: '612 KB',
    accent: '#1A73E8',
    note: 'Clean web markup ready to render directly in client portals.',
  },
  {
    id: 'txt',
    label: 'TXT',
    size: '142 KB',
    accent: '#5F6368',
    note: 'Searchable plain text extracted for legal discovery and compliance.',
  },
  {
    id: 'json',
    label: 'JSON',
    size: '218 KB',
    accent: '#34A853',
    note: 'Structured clauses, headings, and tables ready for your backend API.',
  },
];

export function Scene05InteractiveDemo() {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<DemoPhase>('idle');
  const [selectedFormat, setSelectedFormat] = useState<OutputFormat | null>(null);
  const [copied, setCopied] = useState(false);

  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  const handleUpload = () => {
    clearTimer();
    setSelectedFormat(null);
    setCopied(false);
    setPhase('uploaded');
  };

  const handleSelectFormat = (fmt: OutputFormat) => {
    clearTimer();
    setSelectedFormat(fmt);
    setCopied(false);
    setPhase('converting');

    timerRef.current = window.setTimeout(
      () => {
        setPhase('ready');
      },
      shouldReduceMotion ? 120 : 600
    );
  };

  const handleReset = () => {
    clearTimer();
    setPhase('idle');
    setSelectedFormat(null);
    setCopied(false);
  };

  const formatMeta = FORMAT_OPTIONS.find((item) => item.id === selectedFormat) ?? null;
  const sampleUrl = selectedFormat
    ? `https://edge.docpool.dev/v1/assets/asset_8f29c10/content?format=${selectedFormat}&sig=dp_9a7c2e`
    : '';

  const handleCopy = () => {
    if (!sampleUrl) return;
    navigator.clipboard?.writeText(sampleUrl);
    setCopied(true);
    toast.success('Sample link copied');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="demo" className="bg-white border-b border-[#E8EAED] py-24 lg:py-32">
      <div className="max-w-[1280px] mx-auto px-6">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto space-y-4"
        >
          <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.025em] leading-[1.12] text-[#202124] [text-wrap:balance]">
            See how simple it feels.
          </h2>
          <p className="text-[16px] sm:text-[18px] text-[#5F6368] leading-[1.65]">
            Simulate uploading one business contract, get a permanent asset ID, and pull PDF, HTML,
            plain text, or structured JSON with a single click.
          </p>
        </motion.div>

        {/* Clean Single-Panel Simulation */}
        <div className="mt-12 max-w-2xl mx-auto bg-[#F8F9FA] border border-[#E8EAED] rounded-[28px] p-6 sm:p-10">
          <AnimatePresence mode="wait">
            {phase === 'idle' ? (
              <motion.div
                key="demo-idle"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-[#DADCE0] rounded-2xl p-8 sm:p-10 text-center space-y-6"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center mx-auto">
                  <FileText className="w-6 h-6" />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[17px] font-medium text-[#202124]">master-agreement.docx</p>
                  <p className="text-[14px] text-[#5F6368] tabular-nums">4.2 MB · Sample business contract</p>
                </div>

                <button
                  type="button"
                  onClick={handleUpload}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-[14px] font-medium text-white bg-[#1A73E8] hover:bg-[#1765CC] rounded-full transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
                >
                  <Upload className="w-4 h-4" />
                  Simulate upload
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="demo-active"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Stored Original + Permanent Asset ID */}
                <div className="bg-white border border-[#DADCE0] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-medium text-[#202124] truncate">
                        master-agreement.docx
                      </p>
                      <p className="text-[13px] text-[#5F6368]">
                        Saved as <span className="font-medium text-[#1A73E8]">asset_8f29c10</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5F6368] hover:text-[#202124] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Start over
                  </button>
                </div>

                {/* Format Picker */}
                <div className="space-y-3">
                  <p className="text-[14px] font-medium text-[#202124]">
                    Choose a format to access
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {FORMAT_OPTIONS.map((opt) => {
                      const active = selectedFormat === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectFormat(opt.id)}
                          className={`py-3.5 px-4 rounded-2xl border text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                            active
                              ? 'bg-white border-[#1A73E8] shadow-[0_1px_3px_rgba(26,115,232,0.16)]'
                              : 'bg-white border-[#DADCE0] hover:border-[#BDC1C6]'
                          }`}
                        >
                          <span
                            className="block text-[15px] font-medium"
                            style={{ color: active ? opt.accent : '#202124' }}
                          >
                            {opt.label}
                          </span>
                          <span className="block mt-0.5 text-[12px] text-[#5F6368] tabular-nums">
                            {opt.size}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Simple Conversion / Result Area */}
                <AnimatePresence mode="wait">
                  {phase === 'converting' && (
                    <motion.div
                      key="demo-converting"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="bg-white border border-[#DADCE0] rounded-2xl p-5 flex items-center gap-3 text-[14px] text-[#202124]"
                    >
                      <Loader2 className="w-4 h-4 text-[#1A73E8] animate-spin shrink-0" />
                      <span>Preparing {selectedFormat?.toUpperCase()}...</span>
                    </motion.div>
                  )}

                  {phase === 'ready' && formatMeta && (
                    <motion.div
                      key={`demo-ready-${formatMeta.id}`}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="bg-white border border-[#DADCE0] rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[14px] font-medium text-[#1E8E3E]">
                          {formatMeta.label} ready
                        </span>
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium text-[#1A73E8] border border-[#DADCE0] hover:bg-[#F8F9FA] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#1E8E3E]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy link
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-[13px] text-[#5F6368]">{formatMeta.note}</p>

                      <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#E8EAED] text-[13px] text-[#202124] break-all">
                        {sampleUrl}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mt-6 text-center text-[12px] text-[#5F6368]">
            Simulated preview using sample data — no real file is uploaded.
          </p>
        </div>
      </div>
    </section>
  );
}
