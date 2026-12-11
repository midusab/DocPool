import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Landmark,
  LayoutGrid,
  Scale,
  Terminal,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EcosystemHub3D } from '../three/EcosystemHub3D';

interface EcosystemTarget {
  id: string;
  name: string;
  role: string;
  formats: string;
  endpoint: string;
  description: string;
  accent: string;
  icon: typeof Scale;
}

const ECOSYSTEM_TARGETS: EcosystemTarget[] = [
  {
    id: 'legal',
    name: 'Legal & compliance',
    role: 'Contracts, NDAs & regulatory filings',
    formats: 'Signed PDF · TXT · Audit JSON',
    endpoint: 'GET /v1/assets/{id}/content?format=pdf',
    description:
      'Preserve immutable executed originals with SHA-256 checksums while delivering archival PDFs and extracted text for clause search and compliance audits.',
    accent: '#4285F4',
    icon: Scale,
  },
  {
    id: 'finance',
    name: 'Finance & accounting',
    role: 'Invoices, ledgers & audit packs',
    formats: 'CSV · JSON · PDF',
    endpoint: 'GET /v1/assets/{id}/content?format=csv',
    description:
      'Turn uploaded spreadsheets and vendor statements into clean CSV feeds, structured JSON line items, and board-ready PDFs without manual re-exporting.',
    accent: '#34A853',
    icon: Landmark,
  },
  {
    id: 'saas',
    name: 'B2B SaaS products',
    role: 'Multi-tenant document workflows',
    formats: 'HTML · PDF · Page Previews',
    endpoint: 'GET /v1/assets/{id}/content?format=html',
    description:
      'Power in-app document previews, tenant-scoped downloads, and customer report exports without building or scaling your own conversion workers.',
    accent: '#1A73E8',
    icon: LayoutGrid,
  },
  {
    id: 'realestate',
    name: 'Real estate & insurance',
    role: 'Leases, policies & claims packets',
    formats: 'PDF · TXT · Structured JSON',
    endpoint: 'GET /v1/assets/{id}/content?format=json',
    description:
      'Keep multi-party closing packets, disclosures, and underwriting documents accessible across agent portals, mobile apps, and back-office systems.',
    accent: '#F9AB00',
    icon: Building2,
  },
  {
    id: 'operations',
    name: 'Operations & ERP',
    role: 'Procurement, HR & CRM records',
    formats: 'DOCX · XLSX · PDF',
    endpoint: 'GET /v1/assets/{id}/content?format=pdf',
    description:
      'Synchronize purchase orders, onboarding paperwork, and SOPs across internal departments from one permanent asset ID with full version history.',
    accent: '#EA4335',
    icon: Briefcase,
  },
  {
    id: 'developer',
    name: 'Developer pipelines',
    role: 'APIs, search indexing & automation',
    formats: 'JSON · TXT · Webhooks',
    endpoint: 'POST /v1/assets/{id}/representations',
    description:
      'Trigger batch conversions programmatically, subscribe to signed webhook events, and feed clean extracted text or JSON straight into search and backend jobs.',
    accent: '#34A853',
    icon: Terminal,
  },
];

const PRICING_TIERS = [
  {
    name: 'Developer',
    price: '$0',
    cadence: 'per month',
    summary: 'Build and test document ingestion, conversion, and API delivery.',
    details: '10 GB document vault · 2,500 conversions/mo · REST API, SDKs & signed URLs',
    cta: 'Start free',
    to: '/dashboard',
    featured: false,
  },
  {
    name: 'Business',
    price: '$79',
    cadence: 'per month',
    summary: 'Production document infrastructure for B2B apps and operations teams.',
    details: '500 GB document vault · 100,000 conversions/mo · Webhooks, versioning & audit logs',
    cta: 'Open workspace',
    to: '/dashboard',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    cadence: 'annual contract',
    summary: 'Dedicated throughput, regional data residency, and compliance SLAs.',
    details: 'Unlimited documents · Private VPC & SSO · SOC 2 compliance & retention policies',
    cta: 'Explore API docs',
    to: '/docs',
    featured: false,
  },
];

export function Scene08Ecosystem() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedTargetId, setSelectedTargetId] = useState<string>('saas');

  const activeTarget =
    ECOSYSTEM_TARGETS.find((item) => item.id === selectedTargetId) ?? ECOSYSTEM_TARGETS[2];

  return (
    <>
      {/* SCENE 08 — THE ECOSYSTEM */}
      <section className="bg-[#F8F9FA] border-b border-[#E8EAED] py-24 lg:py-32">
        <div className="max-w-[1280px] mx-auto px-6">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-5"
          >
            <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-medium tracking-[-0.025em] leading-[1.12] text-[#202124] [text-wrap:balance]">
              Where developers and document-driven businesses meet.
            </h2>
            <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#5F6368]">
              DocPool sits quietly beneath your software stack as the shared document layer —
              serving legal, finance, operations, and customer applications from one permanent
              record.
            </p>
          </motion.div>

          {/* Interactive Infrastructure Layer Diagram */}
          <div className="mt-14 bg-white border border-[#DADCE0] rounded-[28px] p-6 sm:p-8 lg:p-10">
            {/* Interactive 3D Ecosystem Distribution Stage */}
            <div className="mb-6">
              <div className="mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-[14px] font-medium text-[#202124]">
                  One canonical hub feeding every connected destination
                </p>
                <p className="text-[13px] text-[#5F6368]">
                  Click any node in 3D or select a surface below
                </p>
              </div>
              <EcosystemHub3D
                nodes={ECOSYSTEM_TARGETS}
                activeId={selectedTargetId}
                onSelect={setSelectedTargetId}
                reducedMotion={Boolean(shouldReduceMotion)}
              />
            </div>

            {/* 6 Connected Application Surfaces */}
            <div
              role="tablist"
              aria-label="Inspect connected application surfaces"
              className="mt-4 sm:mt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
            >
              {ECOSYSTEM_TARGETS.map((target) => {
                const Icon = target.icon;
                const active = target.id === activeTarget.id;

                return (
                  <button
                    key={target.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedTargetId(target.id)}
                    className={`text-left p-5 rounded-2xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                      active
                        ? 'bg-[#E8F0FE]/45 border-[#1A73E8]'
                        : 'bg-white border-[#DADCE0] hover:border-[#BDC1C6] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <Icon
                        className="w-4 h-4 shrink-0"
                        style={{ color: active ? target.accent : '#5F6368' }}
                      />
                      <span className="text-[12px] text-[#5F6368]">{target.formats}</span>
                    </div>
                    <h3 className="mt-3 text-[15px] font-medium text-[#202124]">{target.name}</h3>
                    <p className="mt-1 text-[13px] text-[#5F6368]">{target.role}</p>
                  </button>
                );
              })}
            </div>

            {/* Selected Surface Delivery Contract */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTarget.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-6 pt-6 border-t border-[#E8EAED] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                <div className="lg:col-span-7 space-y-1.5">
                  <p className="text-[13px] font-medium text-[#1A73E8]">
                    Connected surface · {activeTarget.name}
                  </p>
                  <p className="text-[14px] leading-[1.65] text-[#5F6368]">
                    {activeTarget.description}
                  </p>
                </div>
                <div className="lg:col-span-5 bg-[#F8F9FA] border border-[#DADCE0] rounded-xl px-4 py-3.5">
                  <p className="text-[12px] text-[#5F6368]">Typical delivery call</p>
                  <p className="mt-1 text-[13px] font-medium text-[#202124] truncate">
                    {activeTarget.endpoint}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* GOOGLE CLOUD-INSPIRED TRANSPARENT PRICING */}
      <section id="pricing" className="bg-white border-b border-[#E8EAED] py-24 lg:py-28">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-2xl space-y-4">
            <p className="text-[14px] font-medium text-[#1A73E8]">Pricing</p>
            <h2 className="text-[clamp(1.9rem,3.3vw,2.75rem)] font-medium tracking-[-0.025em] leading-[1.14] text-[#202124] [text-wrap:balance]">
              Transparent pricing for engineering and business teams.
            </h2>
            <p className="text-[16px] text-[#5F6368] leading-[1.65]">
              Pay for canonical document storage and transformations — never per duplicate copy.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-[24px] border p-7 flex flex-col justify-between ${
                  tier.featured
                    ? 'border-[#1A73E8] bg-[#E8F0FE]/30'
                    : 'border-[#DADCE0] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[18px] font-medium text-[#202124]">{tier.name}</h3>
                    {tier.featured && (
                      <span className="text-[12px] font-medium text-[#1A73E8]">Recommended</span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-[36px] font-medium tracking-[-0.03em] text-[#202124] tabular-nums">
                      {tier.price}
                    </span>
                    <span className="text-[13px] text-[#5F6368]">{tier.cadence}</span>
                  </div>

                  <p className="mt-3 text-[14px] leading-[1.6] text-[#5F6368]">{tier.summary}</p>
                  <p className="mt-5 pt-5 border-t border-[#E8EAED] text-[13px] leading-[1.6] text-[#3C4043]">
                    {tier.details}
                  </p>
                </div>

                <Link
                  to={tier.to}
                  className={`mt-7 inline-flex items-center justify-center px-5 py-2.5 text-[14px] font-medium rounded-full transition-colors whitespace-nowrap ${
                    tier.featured
                      ? 'bg-[#1A73E8] hover:bg-[#1765CC] text-white'
                      : 'bg-white border border-[#DADCE0] hover:bg-[#F8F9FA] text-[#1A73E8]'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
