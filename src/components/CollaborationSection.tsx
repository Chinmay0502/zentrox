import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../types';
import { Reveal } from './Reveal';

interface CollaborationSectionProps {
  projects: Project[];
  onScrollToContact: () => void;
}

const PRODUCT_INDUSTRIES = [
  'Skincare & Beauty',
  'Food & Beverage',
  'Lifestyle & Apparel',
  'Consumer Tech',
  'D2C E-Commerce',
  'Wellness & Supplements',
];

export const CollaborationSection: React.FC<CollaborationSectionProps> = ({
  projects,
  onScrollToContact,
}) => {
  const thumbOne = projects[0]?.thumbnail_url || '/uploads/seed/thumb-lumiere.png';
  const thumbTwo = projects[3]?.thumbnail_url || '/uploads/seed/thumb-vela.png';
  const thumbThree = projects[5]?.thumbnail_url || '/uploads/seed/thumb-nord.png';

  return (
    <section className="border-t border-[#E6E6E1] bg-[#FFFFFF] py-24 sm:py-28 lg:py-32">
      <div className="container-editorial">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
                Collaboration
              </p>
              <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#111111] sm:text-[46px]">
                Your Product. Our Creativity.
              </h2>
              <p className="mt-5 text-[16px] leading-[1.7] text-[#666660]">
                Have a product worth showcasing? Let&apos;s turn it into compelling
                creative content your audience wants to watch.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {PRODUCT_INDUSTRIES.map((industry) => (
                  <span
                    key={industry}
                    className="rounded-full border border-[#E6E6E1] bg-[#F8F8F6] px-3.5 py-1.5 text-[12.5px] font-medium text-[#444440]"
                  >
                    {industry}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={onScrollToContact}
                className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#111111] px-7 py-3.5 text-[14.5px] font-medium text-[#F8F8F6] transition-all duration-200 hover:bg-[#6C3BFF]"
              >
                Discuss Your Project
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-5 overflow-hidden rounded-2xl bg-[#EAEAE4]">
                  <img
                    src={thumbOne}
                    alt="Skincare product creative"
                    loading="lazy"
                    className="aspect-[3/4] h-full w-full object-cover"
                  />
                </div>
                <div className="col-span-7 flex flex-col gap-4">
                  <div className="overflow-hidden rounded-2xl bg-[#EAEAE4]">
                    <img
                      src={thumbTwo}
                      alt="Food and beverage product creative"
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                  <div className="overflow-hidden rounded-2xl bg-[#EAEAE4]">
                    <img
                      src={thumbThree}
                      alt="Lifestyle brand campaign creative"
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
