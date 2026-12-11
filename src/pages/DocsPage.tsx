import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, Search } from 'lucide-react';
import { toast } from 'sonner';
import { StoryNav } from '../components/story/StoryNav';
import { getCompatibleFormats, SOURCE_FORMATS } from '../services/fileBridgeApi';

type SdkLang = 'javascript' | 'python' | 'curl';

const DOC_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'quickstart', label: 'Quickstart' },
  { id: 'authentication', label: 'Authentication' },
  { id: 'endpoints', label: 'REST API reference' },
  { id: 'signed-urls', label: 'Signed delivery URLs' },
  { id: 'webhooks', label: 'Webhooks' },
  { id: 'formats', label: 'Format compatibility' },
];

const QUICKSTART_SNIPPETS: Record<
  SdkLang,
  { label: string; install: string; code: string }
> = {
  javascript: {
    label: 'JavaScript',
    install: 'npm install @docpool/sdk',
    code: `import { DocPool } from "@docpool/sdk";

const docpool = new DocPool({
  apiKey: process.env.DOCPOOL_API_KEY
});

// Upload a canonical business document once
const asset = await docpool.upload(file, {
  filename: "master-agreement.docx"
});

// Request any compatible output format on demand
const pdf = await docpool.get(asset.id, { format: "pdf", ttl: 900 });
const structured = await docpool.get(asset.id, { format: "json" });

console.log(pdf.url, structured.data);`,
  },
  python: {
    label: 'Python',
    install: 'pip install docpool',
    code: `import os
from docpool import DocPool

client = DocPool(api_key=os.environ["DOCPOOL_API_KEY"])

# Upload a canonical business document once
with open("master-agreement.docx", "rb") as f:
    asset = client.upload(f, filename="master-agreement.docx")

# Request any compatible output format on demand
pdf = client.get(asset.id, format="pdf", ttl=900)
structured = client.get(asset.id, format="json")

print(pdf.url, structured.data)`,
  },
  curl: {
    label: 'cURL',
    install: 'https://api.docpool.dev/v1',
    code: `# Upload a canonical document once
curl -X POST https://api.docpool.dev/v1/assets \\
  -H "Authorization: Bearer dp_live_98a4..." \\
  -F "file=@master-agreement.docx"

# Retrieve a signed PDF delivery URL
curl "https://api.docpool.dev/v1/assets/asset_8f29c10/content?format=pdf&ttl=900" \\
  -H "Authorization: Bearer dp_live_98a4..."`,
  },
};

interface EndpointDoc {
  id: string;
  method: 'POST' | 'GET';
  path: string;
  title: string;
  summary: string;
  params: { name: string; type: string; description: string }[];
  response: string;
}

const ENDPOINT_DOCS: EndpointDoc[] = [
  {
    id: 'upload',
    method: 'POST',
    path: '/v1/assets',
    title: 'Upload a canonical document',
    summary:
      'Stores the original document immutably with SHA-256 verification and returns a permanent Asset ID.',
    params: [
      { name: 'file', type: 'multipart/binary', description: 'Source document (DOCX, PDF, XLSX, PPTX, CSV, MD).' },
      { name: 'filename', type: 'string', description: 'Optional original filename preserved in metadata.' },
      { name: 'collection_id', type: 'string', description: 'Optional logical namespace or tenant folder.' },
    ],
    response: `{
  "id": "asset_8f29c10",
  "filename": "master-agreement.docx",
  "format": "DOCX",
  "version": 1,
  "checksum": "sha256:9f4b2c71a0e81e0",
  "size_bytes": 4404019,
  "status": "ready"
}`,
  },
  {
    id: 'get-asset',
    method: 'GET',
    path: '/v1/assets/{id}',
    title: 'Retrieve document metadata',
    summary:
      'Returns canonical metadata, version history, checksum, and available derived representations.',
    params: [
      { name: 'id', type: 'path string', description: 'Permanent DocPool Asset ID (e.g. asset_8f29c10).' },
    ],
    response: `{
  "id": "asset_8f29c10",
  "filename": "master-agreement.docx",
  "format": "DOCX",
  "available_formats": ["PDF", "HTML", "TXT", "JSON"],
  "created_at": "2026-12-11T09:14:22Z"
}`,
  },
  {
    id: 'convert',
    method: 'POST',
    path: '/v1/assets/{id}/representations',
    title: 'Generate a target format',
    summary:
      'Queues or serves a deterministic conversion directly from the preserved canonical document.',
    params: [
      { name: 'format', type: 'string', description: 'Target representation such as pdf, html, txt, csv, or json.' },
      { name: 'webhook_url', type: 'string', description: 'Optional callback URL notified when processing completes.' },
    ],
    response: `{
  "representation_id": "rep_42c8a1",
  "asset_id": "asset_8f29c10",
  "format": "PDF",
  "status": "ready",
  "duration_ms": 420
}`,
  },
  {
    id: 'content',
    method: 'GET',
    path: '/v1/assets/{id}/content?format={fmt}',
    title: 'Mint a signed delivery URL',
    summary:
      'Issues a short-lived HMAC-signed URL scoped to a single representation and expiry window.',
    params: [
      { name: 'format', type: 'query string', description: 'Desired output format (pdf, html, txt, json, csv).' },
      { name: 'ttl', type: 'integer', description: 'Expiry duration in seconds (default 900, max 86400).' },
    ],
    response: `{
  "asset_id": "asset_8f29c10",
  "format": "PDF",
  "expires_in": 900,
  "url": "https://edge.docpool.dev/v1/assets/asset_8f29c10/content?format=pdf&exp=1765460400&sig=dp_71a9f4c2"
}`,
  },
];

const TTL_OPTIONS = [
  { id: '900', label: '15 minutes', seconds: 900, sig: 'dp_71a9f4c2' },
  { id: '3600', label: '1 hour', seconds: 3600, sig: 'dp_38e1b9a4' },
  { id: '86400', label: '24 hours', seconds: 86400, sig: 'dp_94c2d0f8' },
];

const WEBHOOK_CODE = `import crypto from "node:crypto";

export function verifyDocPoolSignature(rawBody: string, headerSig: string, secret: string) {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(headerSig, "utf8"),
    Buffer.from(\`sha256=\${expected}\`, "utf8")
  );
}`;

const DOCUMENT_SOURCE_FORMATS = SOURCE_FORMATS.filter((fmt) => fmt !== 'MP4');

export function DocsPage() {
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [lang, setLang] = useState<SdkLang>('javascript');
  const [activeEndpointId, setActiveEndpointId] = useState<string>('upload');
  const [selectedTtl, setSelectedTtl] = useState(TTL_OPTIONS[0]);
  const [formatQuery, setFormatQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeEndpoint =
    ENDPOINT_DOCS.find((ep) => ep.id === activeEndpointId) ?? ENDPOINT_DOCS[0];

  const filteredFormats = DOCUMENT_SOURCE_FORMATS.filter((fmt) => {
    const q = formatQuery.trim().toLowerCase();
    if (!q) return true;
    const outputs = getCompatibleFormats(fmt).filter(
      (out) => !['MP4', 'WEBM', 'MP3', 'HLS'].includes(out)
    );
    return (
      fmt.toLowerCase().includes(q) ||
      outputs.some((out) => out.toLowerCase().includes(q))
    );
  });

  const handleCopy = (id: string, text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    toast.success(`${label} copied`);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  const scrollToDocSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const signedUrlPreview = `https://edge.docpool.dev/v1/assets/asset_8f29c10/content?format=pdf&ttl=${selectedTtl.seconds}&sig=${selectedTtl.sig}`;

  return (
    <div className="min-h-screen bg-white text-[#202124] selection:bg-[#1A73E8]/15 selection:text-[#202124]">
      <StoryNav />

      {/* Clean Google Developers Page Header */}
      <div className="bg-[#F8F9FA] border-b border-[#E8EAED]">
        <div className="max-w-[1280px] mx-auto px-6 py-12 lg:py-16">
          <div className="max-w-3xl space-y-4">
            <p className="text-[14px] font-medium text-[#1A73E8]">Documentation</p>
            <h1 className="text-[clamp(2.1rem,3.8vw,3.1rem)] font-medium tracking-[-0.03em] leading-[1.1] text-[#202124] [text-wrap:balance]">
              DocPool API Reference &amp; Guides
            </h1>
            <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#5F6368]">
              Everything developers need to upload canonical business documents, convert formats
              deterministically, mint signed URLs, and verify webhooks.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[14px] font-medium text-white bg-[#1A73E8] hover:bg-[#1765CC] rounded-full transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                Sign up for an API key
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/developers"
                className="inline-flex items-center justify-center px-5 py-2.5 text-[14px] font-medium text-[#1A73E8] bg-white border border-[#DADCE0] hover:bg-[#F8F9FA] rounded-full transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
              >
                Open API console
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Documentation Body */}
      <div className="max-w-[1280px] mx-auto px-6 py-12 lg:py-16">
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          {/* Left Sticky Sidebar Navigation */}
          <aside className="w-full lg:w-60 shrink-0 lg:sticky lg:top-24">
            <p className="px-3 mb-2 text-[12px] font-medium text-[#5F6368]">On this page</p>
            <nav aria-label="Documentation sections" className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
              {DOC_SECTIONS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToDocSection(item.id)}
                    className={`text-left px-3.5 py-2 rounded-full lg:rounded-xl text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                      isActive
                        ? 'bg-[#E8F0FE] text-[#1A73E8]'
                        : 'text-[#5F6368] hover:text-[#202124] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Documentation Content Column */}
          <main className="flex-1 min-w-0 space-y-16">
            {/* Overview */}
            <section id="overview" className="scroll-mt-24 space-y-6">
              <div className="space-y-3">
                <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#202124]">
                  Overview
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#5F6368] max-w-[68ch]">
                  DocPool separates document storage from format delivery. You upload a source file
                  once — such as a DOCX contract, XLSX ledger, PDF invoice, or PPTX proposal — and
                  receive a permanent Asset ID. Every downstream application requests the exact
                  representation it needs through one REST endpoint.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#F8F9FA] border border-[#E8EAED] rounded-2xl p-5 space-y-2">
                  <p className="text-[13px] font-medium text-[#1A73E8]">Base URL</p>
                  <p className="text-[15px] font-medium text-[#202124] break-all">
                    https://api.docpool.dev/v1
                  </p>
                  <p className="text-[13px] text-[#5F6368]">
                    HTTPS-only JSON REST API with versioned endpoints.
                  </p>
                </div>

                <div className="bg-[#F8F9FA] border border-[#E8EAED] rounded-2xl p-5 space-y-2">
                  <p className="text-[13px] font-medium text-[#34A853]">Canonical integrity</p>
                  <p className="text-[15px] font-medium text-[#202124]">Immutable SHA-256</p>
                  <p className="text-[13px] text-[#5F6368]">
                    Source documents are preserved bit-for-bit under permanent IDs.
                  </p>
                </div>

                <div className="bg-[#F8F9FA] border border-[#E8EAED] rounded-2xl p-5 space-y-2">
                  <p className="text-[13px] font-medium text-[#EA4335]">Edge delivery</p>
                  <p className="text-[15px] font-medium text-[#202124]">HMAC signed URLs</p>
                  <p className="text-[13px] text-[#5F6368]">
                    Time-bound delivery links without exposing bucket credentials.
                  </p>
                </div>
              </div>
            </section>

            {/* Quickstart */}
            <section id="quickstart" className="scroll-mt-24 pt-12 border-t border-[#E8EAED] space-y-6">
              <div className="space-y-3">
                <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#202124]">
                  Quickstart
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#5F6368] max-w-[68ch]">
                  Install the official SDK or call the REST API directly. Upload your first
                  document and retrieve a signed PDF URL or structured JSON payload in seconds.
                </p>
              </div>

              <div className="bg-[#202124] rounded-[24px] overflow-hidden shadow-[0_1px_3px_rgba(60,64,67,0.16)]">
                <div className="px-5 py-3.5 border-b border-[#3C4043] flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Choose quickstart language"
                    className="flex items-center gap-1"
                  >
                    {(Object.keys(QUICKSTART_SNIPPETS) as SdkLang[]).map((key) => {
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
                          {QUICKSTART_SNIPPETS[key].label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        'quickstart',
                        QUICKSTART_SNIPPETS[lang].code,
                        `${QUICKSTART_SNIPPETS[lang].label} snippet`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#E8EAED] hover:bg-[#3C4043] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === 'quickstart' ? (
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

                <pre className="p-6 text-[13.5px] font-mono leading-7 text-[#E8EAED] overflow-x-auto">
                  <code>{QUICKSTART_SNIPPETS[lang].code}</code>
                </pre>

                <div className="px-5 py-3.5 border-t border-[#3C4043] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#9AA0A6]">
                  <span>{QUICKSTART_SNIPPETS[lang].install}</span>
                  <span>Node.js 18+ · Python 3.9+ · REST</span>
                </div>
              </div>
            </section>

            {/* Authentication */}
            <section
              id="authentication"
              className="scroll-mt-24 pt-12 border-t border-[#E8EAED] space-y-6"
            >
              <div className="space-y-3">
                <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#202124]">
                  Authentication
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#5F6368] max-w-[68ch]">
                  Authenticate every API request using a Bearer API key in the Authorization
                  header. Keep keys server-side and issue environment-isolated live and test keys
                  with minimal required scopes.
                </p>
              </div>

              <div className="bg-[#202124] rounded-2xl px-5 py-4 flex items-center justify-between gap-4">
                <pre className="text-[13px] font-mono text-[#E8EAED] overflow-x-auto">
                  <code>Authorization: Bearer dp_live_98a4f2c1...</code>
                </pre>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'auth-header',
                      'Authorization: Bearer dp_live_98a4f2c1...',
                      'Header'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#E8EAED] hover:bg-[#3C4043] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'auth-header' ? (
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

              <div className="border border-[#DADCE0] rounded-2xl divide-y divide-[#E8EAED] bg-white">
                {[
                  {
                    scope: 'assets:write',
                    desc: 'Upload new canonical documents and attach revisions.',
                  },
                  {
                    scope: 'assets:read',
                    desc: 'Inspect document metadata, versions, and mint read-only signed URLs.',
                  },
                  {
                    scope: 'representations:create',
                    desc: 'Trigger on-demand conversions to PDF, HTML, TXT, CSV, or JSON.',
                  },
                ].map((item) => (
                  <div
                    key={item.scope}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[14px]"
                  >
                    <span className="font-medium text-[#202124]">{item.scope}</span>
                    <span className="text-[#5F6368]">{item.desc}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Interactive REST API Reference */}
            <section id="endpoints" className="scroll-mt-24 pt-12 border-t border-[#E8EAED] space-y-6">
              <div className="space-y-3">
                <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#202124]">
                  REST API reference
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#5F6368] max-w-[68ch]">
                  Select any core endpoint below to inspect its parameters and JSON response
                  contract.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="tablist" aria-label="REST API endpoints">
                {ENDPOINT_DOCS.map((ep) => {
                  const active = ep.id === activeEndpoint.id;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveEndpointId(ep.id)}
                      className={`text-left p-4 rounded-2xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                        active
                          ? 'bg-[#E8F0FE]/45 border-[#1A73E8]'
                          : 'bg-white border-[#DADCE0] hover:border-[#BDC1C6] hover:bg-[#F8F9FA]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 text-[13px]">
                        <span
                          className={`font-medium ${
                            ep.method === 'POST' ? 'text-[#1A73E8]' : 'text-[#1E8E3E]'
                          }`}
                        >
                          {ep.method}
                        </span>
                        <span className="font-medium text-[#202124] truncate">{ep.path}</span>
                      </div>
                      <p className="mt-1.5 text-[13px] text-[#5F6368]">{ep.title}</p>
                    </button>
                  );
                })}
              </div>

              {/* Endpoint Details Panel */}
              <div className="bg-[#F8F9FA] border border-[#E8EAED] rounded-[24px] p-6 space-y-6">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-[14px]">
                    <span
                      className={`font-medium ${
                        activeEndpoint.method === 'POST' ? 'text-[#1A73E8]' : 'text-[#1E8E3E]'
                      }`}
                    >
                      {activeEndpoint.method}
                    </span>
                    <span className="font-medium text-[#202124]">{activeEndpoint.path}</span>
                  </div>
                  <p className="text-[14px] text-[#5F6368]">{activeEndpoint.summary}</p>
                </div>

                {/* Parameters */}
                <div className="bg-white border border-[#DADCE0] rounded-2xl divide-y divide-[#E8EAED]">
                  {activeEndpoint.params.map((param) => (
                    <div
                      key={param.name}
                      className="px-4 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-[13px]"
                    >
                      <span className="sm:col-span-3 font-medium text-[#202124]">{param.name}</span>
                      <span className="sm:col-span-3 text-[#1A73E8]">{param.type}</span>
                      <span className="sm:col-span-6 text-[#5F6368]">{param.description}</span>
                    </div>
                  ))}
                </div>

                {/* JSON Response */}
                <div className="bg-[#202124] rounded-2xl overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#3C4043] flex items-center justify-between text-[12px] text-[#9AA0A6]">
                    <span>Sample 200 JSON response</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `ep-${activeEndpoint.id}`,
                          activeEndpoint.response,
                          'JSON response'
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-[#E8EAED] hover:text-white cursor-pointer"
                    >
                      {copiedId === `ep-${activeEndpoint.id}` ? (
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
                  <pre className="p-5 text-[13px] font-mono leading-6 text-[#E8EAED] overflow-x-auto">
                    <code>{activeEndpoint.response}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* Signed Delivery URLs */}
            <section
              id="signed-urls"
              className="scroll-mt-24 pt-12 border-t border-[#E8EAED] space-y-6"
            >
              <div className="space-y-3">
                <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#202124]">
                  Signed delivery URLs
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#5F6368] max-w-[68ch]">
                  Never expose raw cloud bucket paths to clients. Mint a short-lived HMAC-signed
                  URL for a specific Asset ID and output format, then hand it directly to browsers,
                  mobile apps, or email links.
                </p>
              </div>

              <div className="bg-[#F8F9FA] border border-[#E8EAED] rounded-[24px] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[14px] font-medium text-[#202124]">
                    Expiration window (TTL)
                  </span>
                  <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#DADCE0] rounded-full">
                    {TTL_OPTIONS.map((opt) => {
                      const active = opt.id === selectedTtl.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedTtl(opt)}
                          className={`px-3.5 py-1 text-[12px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#1A73E8] text-white'
                              : 'text-[#5F6368] hover:text-[#202124]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white border border-[#DADCE0] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[13px] text-[#202124] break-all">{signedUrlPreview}</p>
                  <button
                    type="button"
                    onClick={() => handleCopy('signed-url', signedUrlPreview, 'Signed URL')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium text-[#1A73E8] border border-[#DADCE0] hover:bg-[#F8F9FA] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === 'signed-url' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1E8E3E]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy URL
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>

            {/* Webhooks */}
            <section id="webhooks" className="scroll-mt-24 pt-12 border-t border-[#E8EAED] space-y-6">
              <div className="space-y-3">
                <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#202124]">
                  Webhooks
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#5F6368] max-w-[68ch]">
                  Subscribe to asynchronous events like <span className="font-medium text-[#202124]">asset.uploaded</span> and{' '}
                  <span className="font-medium text-[#202124]">representation.completed</span>.
                  Verify the <span className="font-medium text-[#202124]">X-DocPool-Signature</span> header
                  before processing payloads.
                </p>
              </div>

              <div className="bg-[#202124] rounded-[24px] overflow-hidden">
                <div className="px-5 py-3 border-b border-[#3C4043] flex items-center justify-between text-[12px] text-[#9AA0A6]">
                  <span>Verify HMAC-SHA256 webhook signature (Node.js)</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('webhook', WEBHOOK_CODE, 'Verification code')}
                    className="inline-flex items-center gap-1.5 text-[#E8EAED] hover:text-white cursor-pointer"
                  >
                    {copiedId === 'webhook' ? (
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
                <pre className="p-6 text-[13px] font-mono leading-6 text-[#E8EAED] overflow-x-auto">
                  <code>{WEBHOOK_CODE}</code>
                </pre>
              </div>
            </section>

            {/* Format Compatibility Matrix */}
            <section id="formats" className="scroll-mt-24 pt-12 border-t border-[#E8EAED] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#202124]">
                    Format compatibility
                  </h2>
                  <p className="text-[15px] text-[#5F6368]">
                    Supported canonical business document formats and their on-demand outputs.
                  </p>
                </div>

                <div className="relative w-full sm:w-60">
                  <Search className="w-4 h-4 text-[#80868B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={formatQuery}
                    onChange={(e) => setFormatQuery(e.target.value)}
                    placeholder="Filter format (e.g. PDF, CSV)"
                    aria-label="Filter supported formats"
                    className="w-full h-10 pl-10 pr-4 rounded-full border border-[#DADCE0] bg-white text-[13px] text-[#202124] placeholder:text-[#80868B] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/15"
                  />
                </div>
              </div>

              <div className="border border-[#DADCE0] rounded-[24px] overflow-hidden bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-left text-[14px]">
                    <thead>
                      <tr className="bg-[#F8F9FA] border-b border-[#E8EAED] text-[12px] font-medium text-[#5F6368]">
                        <th className="px-6 py-3.5">Canonical source</th>
                        <th className="px-6 py-3.5">Compatible output formats</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EAED]">
                      {filteredFormats.length === 0 ? (
                        <tr>
                          <td colSpan={2} className="px-6 py-8 text-center text-[#5F6368]">
                            No formats match &ldquo;{formatQuery}&rdquo;.
                          </td>
                        </tr>
                      ) : (
                        filteredFormats.map((fmt) => {
                          const outputs = getCompatibleFormats(fmt).filter(
                            (out) => !['MP4', 'WEBM', 'MP3', 'HLS'].includes(out)
                          );
                          return (
                            <tr key={fmt} className="hover:bg-[#F8F9FA]/70 transition-colors">
                              <td className="px-6 py-4 font-medium text-[#202124]">{fmt}</td>
                              <td className="px-6 py-4 text-[#5F6368]">
                                {outputs.join(' · ')}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Matching Minimal Public Footer */}
      <footer className="bg-[#F8F9FA] border-t border-[#E8EAED] py-10">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-[13px] text-[#5F6368]">
          <div className="flex items-center gap-2.5">
            <span className="font-medium text-[#202124]">DocPool</span>
            <span aria-hidden="true">·</span>
            <span>Document infrastructure for developers and businesses</span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-6">
            <Link to="/" className="hover:text-[#202124] transition-colors">
              Home
            </Link>
            <Link to="/developers" className="hover:text-[#202124] transition-colors">
              API Console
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
