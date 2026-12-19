import type { Category, Project } from '../types';

/**
 * Portfolio projects for ZENTROX.
 * Served directly on Vercel (static hosting) and synced with local mode.
 * To add or swap a video later, drop the file in `public/uploads/seed/`
 * and update the list below.
 */

export const STATIC_CATEGORIES: Category[] = [
  { id: 'cat-ugc', name: 'UGC Ads', slug: 'ugc-ads', display_order: 1 },
  { id: 'cat-ai', name: 'AI Commercials', slug: 'ai-commercials', display_order: 2 },
  { id: 'cat-product', name: 'Product Videos', slug: 'product-videos', display_order: 3 },
  { id: 'cat-beauty', name: 'Beauty & Skincare', slug: 'beauty-skincare', display_order: 4 },
  { id: 'cat-lifestyle', name: 'Lifestyle', slug: 'lifestyle', display_order: 5 },
  { id: 'cat-food', name: 'Food & Beverage', slug: 'food-beverage', display_order: 6 },
];

export const STATIC_PROJECTS: Project[] = [
  {
    id: 'proj-glowmist',
    title: 'Radiance Glow Serum',
    brand_name: 'GLOWMIST',
    description:
      'Sunlit creator-led UGC video highlighting lightweight serum texture and natural skin radiance for paid social campaigns.',
    category_slugs: ['ugc-ads', 'beauty-skincare'],
    aspect_ratio: '9:16',
    video_url: '/uploads/seed/zentrox-2.mp4',
    thumbnail_url: '/uploads/seed/zentrox-2-thumb.jpg',
    duration: '0:10',
    is_featured: true,
    is_published: true,
    display_order: 1,
    creative_angle: 'Soft daylight mirror moment + genuine product hold',
    deliverables: ['9:16 Vertical Ad', 'Creator Hook Cut', 'Paid Social Ready'],
    videos: [],
    created_at: '2026-12-19T00:00:00.000Z',
  },
  {
    id: 'proj-chocova',
    title: 'Crunch Bar Reveal',
    brand_name: 'CHOCOVA',
    description:
      'High-energy food & beverage ad pairing creator reaction with an indulgent caramel-peanut snap close-up.',
    category_slugs: ['food-beverage', 'ai-commercials'],
    aspect_ratio: '16:9',
    video_url: '/uploads/seed/zentrox-5.mp4',
    thumbnail_url: '/uploads/seed/zentrox-5-thumb.jpg',
    duration: '0:06',
    is_featured: true,
    is_published: true,
    display_order: 2,
    creative_angle: 'Bold packaging reveal + tactile chocolate snap finish',
    deliverables: ['16:9 Commercial Cut', 'Macro Product Shot', 'Social Ad Ready'],
    videos: [],
    created_at: '2026-12-19T00:00:00.000Z',
  },
  {
    id: 'proj-soniq',
    title: 'Mini Speaker Showcase',
    brand_name: 'SONIQ',
    description:
      'Warm desktop creator showcase leading into a sharp close-up reveal of the glowing LED acoustic ring.',
    category_slugs: ['product-videos', 'ugc-ads'],
    aspect_ratio: '9:16',
    video_url: '/uploads/seed/zentrox-3.mp4',
    thumbnail_url: '/uploads/seed/zentrox-3-thumb.jpg',
    duration: '0:10',
    is_featured: false,
    is_published: true,
    display_order: 3,
    creative_angle: 'Hands-on unboxing hook + glowing LED hero close-up',
    deliverables: ['9:16 Vertical Ad', 'Product Hero Cut', 'Reels & TikTok Ready'],
    videos: [],
    created_at: '2026-12-19T00:00:00.000Z',
  },
  {
    id: 'proj-lumora',
    title: 'Sculptural Bedside Lamp',
    brand_name: 'LUMORA',
    description:
      'Cozy evening lifestyle commercial capturing warm touch-activated lighting designed for modern home decor brands.',
    category_slugs: ['ai-commercials', 'lifestyle'],
    aspect_ratio: '16:9',
    video_url: '/uploads/seed/zentrox-4.mp4',
    thumbnail_url: '/uploads/seed/zentrox-4-thumb.jpg',
    duration: '0:10',
    is_featured: true,
    is_published: true,
    display_order: 4,
    creative_angle: 'Interactive touch-on moment + warm ambient room mood',
    deliverables: ['16:9 Hero Commercial', 'Lifestyle Showcase', 'Web Banner Loop'],
    videos: [],
    created_at: '2026-12-19T00:00:00.000Z',
  },
  {
    id: 'proj-skincare-ugc',
    title: 'Everyday Cream Routine',
    brand_name: 'SKINCARE UGC',
    description:
      'Authentic home-setting talking-head UGC ad tailored for skincare brands seeking relatable, scroll-stopping storytelling.',
    category_slugs: ['ugc-ads', 'beauty-skincare'],
    aspect_ratio: '9:16',
    video_url: '/uploads/seed/zentrox-1.mp4',
    thumbnail_url: '/uploads/seed/zentrox-1-thumb.jpg',
    duration: '0:10',
    is_featured: false,
    is_published: true,
    display_order: 5,
    creative_angle: 'Natural daylight creator presentation + jar close-up',
    deliverables: ['9:16 Full HD 1080p', 'UGC Story Format', 'Paid Social Ready'],
    videos: [],
    created_at: '2026-12-19T00:00:00.000Z',
  },
  {
    id: 'proj-eyewear',
    title: 'City Eyewear Commercial',
    brand_name: 'LIFESTYLE EDIT',
    description:
      'Crisp urban eyewear commercial featuring shallow architectural depth of field and effortless street-style pacing.',
    category_slugs: ['lifestyle', 'ai-commercials'],
    aspect_ratio: '16:9',
    video_url: '/uploads/seed/zentrox-6.mp4',
    thumbnail_url: '/uploads/seed/zentrox-6-thumb.jpg',
    duration: '0:06',
    is_featured: false,
    is_published: true,
    display_order: 6,
    creative_angle: 'Dynamic lens reveal in sunlit modern city setting',
    deliverables: ['16:9 Commercial Spot', 'Brand Lookbook Cut', 'Hero Web Ready'],
    videos: [],
    created_at: '2026-12-19T00:00:00.000Z',
  },
];
