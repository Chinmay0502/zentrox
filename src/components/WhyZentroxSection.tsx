import React from 'react';
import { Reveal } from './Reveal';

const ADVANTAGES = [
  'AI-powered creative production',
  'Modern UGC-style storytelling',
  'Flexible creative concepts',
  'Product-focused visuals',
  'Efficient content production',
  'Multiple creative directions',
  'Brand-first approach',
];

export const WhyZentroxSection: React.FC = () => {
  return (
    <section className="border-t border-[#E6E6E1] bg-[#FFFFFF] py-24 sm:py-28 lg:py-32">
      <div className="container-editorial">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
                Why ZENTROX
              </p>
              <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#111111] sm:text-[44px] lg:text-[48px]">
                Built for Brands That Want More.
              </h2>
              <p className="mt-6 text-[16px] leading-[1.7] text-[#666660]">
                We combine modern creative technology with advertising-focused
                storytelling to help brands produce content that feels engaging,
                looks premium, and communicates clearly.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <div className="border-t border-[#E6E6E1]">
              {ADVANTAGES.map((item, idx) => (
                <Reveal key={item} delay={idx * 0.04}>
                  <div className="group flex items-center justify-between gap-6 border-b border-[#E6E6E1] py-5 sm:py-6">
                    <div className="flex items-center gap-5">
                      <span className="text-[12px] font-semibold tabular-nums text-[#777777] transition-colors group-hover:text-[#6C3BFF]">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-[18px] font-medium text-[#111111] sm:text-[21px]">
                        {item}
                      </span>
                    </div>
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4D4CE] transition-colors group-hover:bg-[#6C3BFF]"
                      aria-hidden="true"
                    />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
