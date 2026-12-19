import React from 'react';
import { Reveal } from './Reveal';

const SERVICES = [
  {
    number: '01',
    title: 'AI UGC Ads',
    description:
      'Authentic-looking, engaging UGC-style video ads designed to introduce products, communicate benefits, and inspire action.',
  },
  {
    number: '02',
    title: 'AI Product Commercials',
    description:
      'Premium product-focused video creatives that make your brand look polished, desirable, and memorable.',
  },
  {
    number: '03',
    title: 'Performance Ad Creatives',
    description:
      'Creative concepts and video variations designed for paid advertising campaigns across Instagram, Facebook, and other digital platforms.',
  },
  {
    number: '04',
    title: 'Product Storytelling',
    description:
      'Short-form videos that turn product features into compelling stories customers can understand and connect with.',
  },
  {
    number: '05',
    title: 'Social Media Video Content',
    description:
      'Scroll-stopping short-form creative content for modern social media brands.',
  },
  {
    number: '06',
    title: 'Creative Variations',
    description:
      'Multiple hooks, concepts, and creative angles to help brands explore new advertising approaches.',
  },
];

export const ServicesSection: React.FC = () => {
  return (
    <section id="services" className="scroll-mt-[72px] border-t border-[#E6E6E1] py-24 sm:py-28 lg:py-32">
      <div className="container-editorial">
        <Reveal>
          <div className="max-w-[640px]">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
              Services
            </p>
            <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#111111] sm:text-[46px] lg:text-[52px]">
              Creative Solutions for Modern Brands.
            </h2>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#E6E6E1] bg-[#E6E6E1] sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, idx) => (
            <Reveal
              key={service.number}
              delay={idx * 0.05}
              className="group flex flex-col justify-between bg-[#F8F8F6] p-8 transition-colors duration-300 hover:bg-[#FFFFFF] sm:p-10"
            >
              <div>
                <span className="font-display text-[12px] font-semibold tracking-[0.14em] text-[#6C3BFF]">
                  {service.number}
                </span>
                <h3 className="mt-5 font-display text-[22px] font-semibold leading-snug text-[#111111]">
                  {service.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.65] text-[#6A6A64]">
                  {service.description}
                </p>
              </div>
              <div className="mt-8 h-px w-8 bg-[#D4D4CE] transition-all duration-300 group-hover:w-14 group-hover:bg-[#6C3BFF]" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
