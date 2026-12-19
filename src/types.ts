export type AspectRatio = '9:16' | '16:9';

export interface Category {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  created_at?: string;
}

export interface ProjectVideo {
  id: string;
  label: string;
  video_url: string;
  video_storage_path?: string;
  thumbnail_url?: string;
  aspect_ratio: AspectRatio;
  duration?: string;
  display_order?: number;
}

export interface Project {
  id: string;
  title: string;
  brand_name: string;
  description: string;
  category_slugs: string[];
  aspect_ratio: AspectRatio;
  video_url: string;
  video_storage_path?: string;
  thumbnail_url: string;
  thumbnail_storage_path?: string;
  duration?: string;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  creative_angle?: string;
  deliverables?: string[];
  videos?: ProjectVideo[];
  created_at: string;
  updated_at?: string;
}

export type InquiryStatus = 'new' | 'reviewing' | 'replied' | 'archived';

export interface Inquiry {
  id: string;
  name: string;
  brand: string;
  email: string;
  whatsapp?: string;
  website_or_instagram?: string;
  creative_type: string;
  budget?: string;
  details: string;
  status: InquiryStatus;
  notes?: string;
  created_at: string;
}

export interface SiteSettings {
  budget_options: string[];
  whatsapp_number: string;
  whatsapp_message: string;
  email: string;
  instagram_url: string;
  linkedin_url: string;
  updated_at?: string;
}

export interface UploadResult {
  url: string;
  path: string;
}

export interface AdminUser {
  email: string;
}

export const CREATIVE_TYPE_OPTIONS = [
  'AI UGC Ads',
  'Product Commercials',
  'Performance Ad Creatives',
  'Social Media Content',
  'Multiple Creative Formats',
  'Other',
] as const;
