import React from 'react';
import { motion } from 'framer-motion';
import { Reveal } from './Reveal';

const STEPS = [
  {
    step: '01',
    title: 'Discover',
    description: 'We understand your brand, product, audience, and campaign objectives.',
  },
  {
    step: '02',
    title: 'Concept',
    description: 'We develop creative angles, hooks, scripts, and visual directions.',
  },
  {
    step: '03',
    title: 'Create',
    description: 'We produce premium UGC-style videos and AI-powered advertising creatives.',
  },
  {
    step: '04',
    title: 'Deliver',
    description:
      'Your finished creatives are delivered ready for review and use in your marketing campaigns.',
  },
];

export const ProcessSection: React.FC = () => {
  return (
    <section id="process" className="scroll-mt-[72px] border-t border-[#E6E6E1] py-24 sm:py-28 lg:py-32">
      <div className="container-editorial">
        <Reveal>
          <div className="max-w-[640px]">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
              Creative Process
            </p>
            <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#111111] sm:text-[46px] lg:text-[52px]">
              From Product to Powerful Creative.
            </h2>
          </div>
        </Reveal>

        <div className="relative mt-16">
          {/* Animated horizontal line (desktop) */}
          <div className="pointer-events-none absolute left-0 right-0 top-[21px] hidden h-px bg-[#E6E6E1] lg:block">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-[#111111]"
            />
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.08} className="relative flex flex-col">
                <div className="relative flex items-center gap-4 lg:block">
                  <div className="relative z-10 inline-flex h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[#111111] bg-[#F8F8F6] px-3 font-display text-[12px] font-bold tracking-[0.1em] text-[#111111]">
                    {item.step}
                  </div>
                  <div className="h-px flex-1 bg-[#E6E6E1] lg:hidden" />
                </div>

                <h3 className="mt-6 font-display text-[24px] font-semibold text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.65] text-[#6A6A64]">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
