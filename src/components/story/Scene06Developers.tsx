import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, Play } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';

type SdkLang = 'javascript' | 'python' | 'curl';

const CODE_EXAMPLES: Record<SdkLang, { label: string; install: string; code: string }> = {
  javascript: {
    label: 'JavaScript',
    install: 'npm install @docpool/sdk',
    code: `const asset = await docpool.upload(file);

const pdf = await docpool.get(asset.id, {
  format: "pdf"
});

console.log(pdf.url);`,
  },
  python: {
    label: 'Python',
    install: 'pip install docpool',
    code: `asset = docpool.upload(file)

pdf = docpool.get(
    asset.id,
    format="pdf"
)

print(pdf.url)`,
  },
  curl: {
    label: 'cURL',
    install: 'https://api.docpool.dev/v1',
    code: `curl -X POST https://api.docpool.dev/v1/assets \\
  -H "Authorization: Bearer dp_live_98a4..." \\
  -F "file=@master-agreement.docx"

curl "https://api.docpool.dev/v1/assets/asset_8f29c10/content?format=pdf" \\
  -H "Authorization: Bearer dp_live_98a4..."`,
  },
};

const DEVELOPER_CAPABILITIES = [
  {
    title: 'Document REST API',
    description: 'Predictable resource URLs for document upload, format conversion, and text extraction.',
  },
  {
    title: 'Scoped signed URLs',
    description: 'Issue expiring cryptographic URLs per tenant, document version, and target format.',
  },
  {
    title: 'Environment API keys',
    description: 'Isolated live and test credentials with granular read, write, and audit scopes.',
  },
  {
    title: 'On-demand format negotiation',
    description: 'Request PDF, HTML, CSV, TXT, or JSON via query parameter without running worker fleets.',
  },
  {
    title: 'Signed webhooks',
    description: 'Receive verified HTTP callbacks the moment batch document conversions complete.',
  },
  {
    title: 'Typed SDK integrations',
    description: 'Lightweight clients for TypeScript, Python, Go, and direct backend HTTP pipelines.',
  },
];

export function Scene06Developers() {
  const shouldReduceMotion = useReducedMotion();
  const [lang, setLang] = useState<SdkLang>('javascript');
  const [copied, setCopied] = useState(false);
  const [runState, setRunState] = useState<'idle' | 'uploaded' | 'done'>('done');

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleCopy = () => {
    navigator.clipboard?.writeText(CODE_EXAMPLES[lang].code);
    setCopied(true);
    toast.success(`${CODE_EXAMPLES[lang].label} snippet copied`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleRunExample = () => {
    clearTimers();
    setRunState('idle');

    const t1 = window.setTimeout(() => setRunState('uploaded'), shouldReduceMotion ? 60 : 280);
    const t2 = window.setTimeout(() => setRunState('done'), shouldReduceMotion ? 120 : 720);
    timersRef.current.push(t1, t2);
  };

  return (
    <section
      id="developers"
      className="bg-[#F8F9FA] text-[#202124] border-b border-[#E8EAED] py-24 lg:py-32"
    >
      <div className="max-w-[1280px] mx-auto px-6">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-5"
        >
          <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.025em] leading-[1.12] text-[#202124] [text-wrap:balance]">
            Two API calls from upload to any format.
          </h2>
          <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#5F6368]">
            Skip self-hosted LibreOffice workers, brittle PDF parsers, and expiring storage scripts.
            Upload a document once and request any format through a single REST API or SDK.
          </p>
        </motion.div>

        {/* Code + Simple Click-to-Run Response Split */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Code Window */}
          <div className="lg:col-span-6 bg-[#202124] rounded-[24px] flex flex-col justify-between overflow-hidden shadow-[0_1px_3px_rgba(60,64,67,0.16)]">
            <div className="px-5 py-3.5 border-b border-[#3C4043] flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Choose code example language"
                className="flex items-center gap-1"
              >
                {(Object.keys(CODE_EXAMPLES) as SdkLang[]).map((key) => {
                  const active = key === lang;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setLang(key)}
                      className={`px-3.5 py-1.5 text-[12px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#3C4043] text-[#8AB4F8]'
                          : 'text-[#BDC1C6] hover:text-white'
                      }`}
                    >
                      {CODE_EXAMPLES[key].label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#E8EAED] hover:bg-[#3C4043] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#81C995]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <pre className="p-6 text-[14px] font-mono leading-7 text-[#E8EAED] overflow-x-auto flex-1">
              <code>{CODE_EXAMPLES[lang].code}</code>
            </pre>

            <div className="px-5 py-3.5 border-t border-[#3C4043] flex items-center justify-between text-[12px] text-[#9AA0A6]">
              <span>{CODE_EXAMPLES[lang].install}</span>
              <span>REST API</span>
            </div>
          </div>

          {/* Simple 2-Result Response Simulation */}
          <div className="lg:col-span-6 bg-white border border-[#DADCE0] rounded-[24px] p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E8EAED]">
              <span className="text-[14px] font-medium text-[#202124]">Simulated response</span>
              <button
                type="button"
                onClick={handleRunExample}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium text-[#1A73E8] bg-[#E8F0FE] hover:bg-[#D2E3FC] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3" />
                Run example
              </button>
            </div>

            <div className="my-6 space-y-4">
              <div
                className={`rounded-2xl border p-4 transition-opacity duration-200 ${
                  runState === 'idle'
                    ? 'opacity-40 bg-[#F8F9FA] border-[#E8EAED]'
                    : 'opacity-100 bg-[#F8F9FA] border-[#DADCE0]'
                }`}
              >
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-[#1A73E8]">Upload document</span>
                  <span className="text-[#5F6368]">POST /v1/assets</span>
                </div>
                <p className="mt-2 text-[14px] font-medium text-[#202124]">
                  {runState === 'idle' ? 'Sending master-agreement.docx...' : 'Created asset_8f29c10'}
                </p>
              </div>

              <div
                className={`rounded-2xl border p-4 transition-opacity duration-200 ${
                  runState === 'done'
                    ? 'opacity-100 bg-[#E8F0FE]/45 border-[#1A73E8]'
                    : 'opacity-40 bg-[#F8F9FA] border-[#E8EAED]'
                }`}
              >
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-[#1E8E3E]">Access as PDF</span>
                  <span className="text-[#5F6368]">GET /content?format=pdf</span>
                </div>
                <p className="mt-2 text-[13px] text-[#202124] break-all">
                  {runState === 'done'
                    ? 'https://edge.docpool.dev/v1/assets/asset_8f29c10/content?format=pdf&sig=dp_9a7c'
                    : 'Waiting for asset ID...'}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8EAED] flex flex-wrap items-center justify-between gap-4">
              <span className="text-[13px] text-[#5F6368]">
                Two lines of code from upload to signed URL.
              </span>
              <Link
                to="/docs"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1A73E8] hover:text-[#1765CC] transition-colors whitespace-nowrap shrink-0"
              >
                Explore developer documentation
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Clean 6-Item Typographic Developer Matrix */}
        <div className="mt-16 pt-12 border-t border-[#DADCE0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
          {DEVELOPER_CAPABILITIES.map((cap) => (
            <div key={cap.title} className="space-y-2">
              <h3 className="text-[15px] font-medium text-[#202124]">{cap.title}</h3>
              <p className="text-[14px] leading-[1.6] text-[#5F6368]">{cap.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
