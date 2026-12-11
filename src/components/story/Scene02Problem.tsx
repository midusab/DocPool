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
    obstacle: 'Duplicate files',
    detail:
      'The same document is uploaded separately to your web app, mobile backend, and customer portal — multiplying copies from day one.',
    system: 'App Upload Form',
  },
  {
    id: 'storage',
    stage: 'Storage',
    obstacle: 'Scattered storage',
    detail:
      'Originals land in one object bucket while thumbnails, exports, and backups drift across unlinked folders and cloud accounts.',
    system: 'Unlinked Object Buckets',
  },
  {
    id: 'conversion',
    stage: 'Conversion tool',
    obstacle: 'Incompatible formats',
    detail:
      'Teams bolt on brittle third-party converters or headless browser scripts that break on complex fonts, tables, or large spreadsheets.',
    system: 'Ad-hoc Worker Queue',
  },
  {
    id: 'download',
    stage: 'Download',
    obstacle: 'Broken links',
    detail:
      'Users download local exports or share raw storage paths that expire, return 403 errors, or point to outdated revisions.',
    system: 'Manual Export Link',
  },
  {
    id: 'another-app',
    stage: 'Another application',
    obstacle: 'Repeated integrations',
    detail:
      'When your analytics service, mobile client, or LMS needs the same asset, engineers rewrite parsing and auth logic all over again.',
    system: 'Downstream Service',
  },
  {
    id: 're-upload',
    stage: 'Re-upload',
    obstacle: 'Lost source of truth',
    detail:
      'Converted copies get re-uploaded into another system with a new filename, severing all connection to the original file.',
    system: 'External Platform',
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
            One file. Too many obstacles.
          </h2>
          <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#5F6368]">
            Follow a single file as it tries to move across modern software. Every hop introduces a
            new tool, a new copy, and another point of failure.
          </p>
        </motion.div>

        {/* Disconnected Pipeline Chain Summary */}
        <div className="mt-12 pb-6 border-b border-[#DADCE0] overflow-x-auto">
          <div className="flex items-center gap-3 text-[14px] text-[#5F6368] whitespace-nowrap min-w-max">
            <span className="font-medium text-[#202124]">Upload</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Storage</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Conversion tool</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Download</span>
            <span aria-hidden="true" className="text-[#BDC1C6]">→</span>
            <span className="font-medium text-[#202124]">Another application</span>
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
            File management shouldn&apos;t require a different solution for every application.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
