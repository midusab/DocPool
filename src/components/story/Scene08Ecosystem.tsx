import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Globe,
  GraduationCap,
  LayoutGrid,
  Smartphone,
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
  icon: typeof Globe;
}

const ECOSYSTEM_TARGETS: EcosystemTarget[] = [
  {
    id: 'websites',
    name: 'Websites',
    role: 'Editorial & customer portals',
    formats: 'HTML · PDF · WebP',
    endpoint: 'GET /v1/assets/{id}/content?format=html',
    description:
      'Render responsive HTML previews, downloadable whitepapers, and crisp cover thumbnails directly from one canonical source file.',
    accent: '#4285F4',
    icon: Globe,
  },
  {
    id: 'mobile',
    name: 'Mobile applications',
    role: 'iOS & Android clients',
    formats: 'Thumbnails · Adaptive video · PDF',
    endpoint: 'GET /v1/assets/{id}/content?format=webp',
    description:
      'Deliver bandwidth-aware assets and compact signed URLs tailored to mobile screens without forcing clients to parse heavy office files.',
    accent: '#34A853',
    icon: Smartphone,
  },
  {
    id: 'saas',
    name: 'SaaS platforms',
    role: 'Multi-tenant customer workflows',
    formats: 'PDF · JSON · CSV',
    endpoint: 'GET /v1/assets/{id}/content?format=json',
    description:
      'Unify user uploads, automated report exports, and tenant-scoped file permissions under one consistent infrastructure layer.',
    accent: '#1A73E8',
    icon: LayoutGrid,
  },
  {
    id: 'lms',
    name: 'Learning management systems',
    role: 'Courses & digital curricula',
    formats: 'EPUB · PDF · Slides · Video',
    endpoint: 'GET /v1/assets/{id}/content?format=epub',
    description:
      'Publish courseware once and serve readers, slide viewers, lecture videos, and extracted text transcripts across every student device.',
    accent: '#F9AB00',
    icon: GraduationCap,
  },
  {
    id: 'business',
    name: 'Business software',
    role: 'ERP, CRM & legal systems',
    formats: 'DOCX · XLSX · Signed PDF',
    endpoint: 'GET /v1/assets/{id}/content?format=pdf',
    description:
      'Keep contracts, invoices, and operational spreadsheets synchronized across departments with verifiable checksums and version history.',
    accent: '#EA4335',
    icon: Briefcase,
  },
  {
    id: 'developer',
    name: 'Developer applications',
    role: 'Pipelines, APIs & automation',
    formats: 'JSON · TXT · Webhooks',
    endpoint: 'POST /v1/assets/{id}/representations',
    description:
      'Trigger conversions programmatically, subscribe to signed webhook events, and feed clean extracted text or datasets into internal tools.',
    accent: '#34A853',
    icon: Terminal,
  },
];

const PRICING_TIERS = [
  {
    name: 'Developer',
    price: '$0',
    cadence: 'per month',
    summary: 'Start building and testing file workflows immediately.',
    details: '10 GB storage · 2,500 conversions/mo · Signed URLs & REST API',
    cta: 'Start free',
    to: '/dashboard',
    featured: false,
  },
  {
    name: 'Growth',
    price: '$79',
    cadence: 'per month',
    summary: 'Production infrastructure for growing SaaS products and teams.',
    details: '500 GB storage · 100,000 conversions/mo · Webhooks & custom TTL policies',
    cta: 'Open workspace',
    to: '/dashboard',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    cadence: 'annual contract',
    summary: 'Dedicated throughput, regional residency, and SLA guarantees.',
    details: 'Unlimited assets · Private VPC endpoints · SOC 2 & audit exports',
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
              Your files. Wherever your applications need them.
            </h2>
            <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#5F6368]">
              DocPool sits quietly beneath your product stack as the shared file layer — delivering
              the exact format each destination expects from one permanent asset record.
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
              Predictable infrastructure pricing.
            </h2>
            <p className="text-[16px] text-[#5F6368] leading-[1.65]">
              Pay for canonical storage and transformations — never per duplicate file copy.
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
