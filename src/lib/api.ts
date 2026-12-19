import { isSupabaseEnabled, supabase, SUPABASE_BUCKET } from './supabase';
import { STATIC_CATEGORIES, STATIC_PROJECTS } from '../data/seedPortfolio';
import type {
  AdminUser,
  Category,
  Inquiry,
  InquiryStatus,
  Project,
  SiteSettings,
  UploadResult,
} from '../types';

const TOKEN_KEY = 'zentrox_admin_token';

export const getBackendMode = (): 'supabase' | 'local-server' =>
  isSupabaseEnabled ? 'supabase' : 'local-server';

function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage quota errors
  }
}

async function localFetch<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = false
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getStoredToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else if (requireAuth) {
    throw new Error('Unauthorized. Please sign in.');
  }

  const res = await fetch(path, { ...options, headers });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw new Error(json?.error || `Request failed (${res.status})`);
  }
  return json as T;
}

// =========================================================================
// AUTH
// =========================================================================
export async function loginAdmin(email: string, password: string): Promise<AdminUser> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) throw new Error(error?.message || 'Sign-in failed.');
    // Verify admin allowlist
    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();
    if (!adminRow) {
      await supabase.auth.signOut();
      throw new Error('This account is not authorized as a ZENTROX administrator.');
    }
    return { email: data.user.email || email };
  }

  const result = await localFetch<{ token: string; user: AdminUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setStoredToken(result.token);
  return result.user;
}

export async function logoutAdmin(): Promise<void> {
  if (isSupabaseEnabled && supabase) {
    await supabase.auth.signOut();
    return;
  }
  setStoredToken(null);
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  if (isSupabaseEnabled && supabase) {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();
    if (!adminRow) return null;
    return { email: data.user.email || '' };
  }

  const token = getStoredToken();
  if (!token) return null;
  try {
    const res = await localFetch<{ user: AdminUser }>('/api/auth/me', {}, true);
    return res.user;
  } catch {
    setStoredToken(null);
    return null;
  }
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (isSupabaseEnabled && supabase) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
    return;
  }
  await localFetch(
    '/api/auth/change-password',
    {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    },
    true
  );
}

// =========================================================================
// CATEGORIES
// =========================================================================
export async function fetchCategories(): Promise<Category[]> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) throw new Error(error.message);
    return Array.isArray(data) ? (data as Category[]) : [];
  }

  try {
    const result = await localFetch<Category[] | null>('/api/categories');
    return Array.isArray(result) ? result : STATIC_CATEGORIES;
  } catch {
    // Graceful static fallback for Vercel / static hosting without backend API
    return STATIC_CATEGORIES;
  }
}

export async function createCategory(name: string): Promise<Category> {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .insert([{ name: name.trim(), slug, display_order: 99 }])
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Category;
  }
  return localFetch<Category>(
    '/api/categories',
    { method: 'POST', body: JSON.stringify({ name, slug }) },
    true
  );
}

export async function updateCategory(
  id: string,
  patch: Partial<Pick<Category, 'name' | 'slug' | 'display_order'>>
): Promise<Category> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Category;
  }
  return localFetch<Category>(
    `/api/categories/${id}`,
    { method: 'PUT', body: JSON.stringify(patch) },
    true
  );
}

export async function deleteCategory(id: string): Promise<void> {
  if (isSupabaseEnabled && supabase) {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await localFetch(`/api/categories/${id}`, { method: 'DELETE' }, true);
}

// =========================================================================
// PROJECTS & VIDEOS
// =========================================================================
export async function fetchProjects(includeAll = false): Promise<Project[]> {
  if (isSupabaseEnabled && supabase) {
    let query = supabase
      .from('projects')
      .select('*, videos:project_videos(*)')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (!includeAll) {
      query = query.eq('is_published', true);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return (Array.isArray(data) ? data : []).map((project) => ({
      ...(project as Project),
      videos: Array.isArray(project.videos) ? project.videos : [],
    }));
  }

  try {
    const result = await localFetch<Project[] | null>(
      includeAll ? '/api/projects?all=true' : '/api/projects',
      {},
      includeAll
    );

    return Array.isArray(result)
      ? result.map((project) => ({
          ...project,
          videos: Array.isArray(project.videos) ? project.videos : [],
        }))
      : includeAll
        ? []
        : STATIC_PROJECTS;
  } catch (err) {
    if (includeAll) throw err;
    // Graceful static fallback for Vercel / static hosting without backend API
    return STATIC_PROJECTS;
  }
}

export async function fetchProjectById(id: string): Promise<Project> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase
      .from('projects')
      .select('*, videos:project_videos(*)')
      .eq('id', id)
      .single();
    if (error) throw new Error(error.message);
    return data as Project;
  }
  try {
    return await localFetch<Project>(`/api/projects/${id}`);
  } catch {
    const found = STATIC_PROJECTS.find((p) => p.id === id);
    if (!found) throw new Error('Project not found.');
    return found;
  }
}

export async function createProject(
  payload: Omit<Project, 'id' | 'created_at' | 'updated_at'>
): Promise<Project> {
  if (isSupabaseEnabled && supabase) {
    const { videos = [], ...projectFields } = payload;
    const { data, error } = await supabase
      .from('projects')
      .insert([projectFields])
      .select()
      .single();
    if (error) throw new Error(error.message);
    const created = data as Project;
    if (videos.length > 0) {
      const videoRows = videos.map((v, idx) => ({
        project_id: created.id,
        label: v.label,
        video_url: v.video_url,
        video_storage_path: v.video_storage_path || '',
        thumbnail_url: v.thumbnail_url || '',
        aspect_ratio: v.aspect_ratio,
        duration: v.duration || '',
        display_order: idx + 1,
      }));
      await supabase.from('project_videos').insert(videoRows);
    }
    return fetchProjectById(created.id);
  }
  return localFetch<Project>(
    '/api/projects',
    { method: 'POST', body: JSON.stringify(payload) },
    true
  );
}

export async function updateProject(id: string, patch: Partial<Project>): Promise<Project> {
  if (isSupabaseEnabled && supabase) {
    const { videos, id: _ignoreId, created_at: _c, updated_at: _u, ...fields } = patch;
    const { error } = await supabase.from('projects').update(fields).eq('id', id);
    if (error) throw new Error(error.message);
    if (Array.isArray(videos)) {
      await supabase.from('project_videos').delete().eq('project_id', id);
      if (videos.length > 0) {
        const videoRows = videos.map((v, idx) => ({
          project_id: id,
          label: v.label,
          video_url: v.video_url,
          video_storage_path: v.video_storage_path || '',
          thumbnail_url: v.thumbnail_url || '',
          aspect_ratio: v.aspect_ratio,
          duration: v.duration || '',
          display_order: idx + 1,
        }));
        await supabase.from('project_videos').insert(videoRows);
      }
    }
    return fetchProjectById(id);
  }
  return localFetch<Project>(
    `/api/projects/${id}`,
    { method: 'PUT', body: JSON.stringify(patch) },
    true
  );
}

export async function reorderProjects(orderedIds: string[]): Promise<void> {
  if (isSupabaseEnabled && supabase) {
    const client = supabase;
    await Promise.all(
      orderedIds.map((id, idx) =>
        client.from('projects').update({ display_order: idx + 1 }).eq('id', id)
      )
    );
    return;
  }
  await localFetch(
    '/api/projects/reorder',
    { method: 'POST', body: JSON.stringify({ orderedIds }) },
    true
  );
}

export async function deleteProject(id: string, project?: Project): Promise<void> {
  if (isSupabaseEnabled && supabase) {
    if (project) {
      const paths = [
        project.video_storage_path,
        project.thumbnail_storage_path,
        ...(project.videos || []).map((v) => v.video_storage_path),
      ].filter(Boolean) as string[];
      if (paths.length > 0) {
        await supabase.storage.from(SUPABASE_BUCKET).remove(paths);
      }
    }
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await localFetch(`/api/projects/${id}`, { method: 'DELETE' }, true);
}

// =========================================================================
// FILE UPLOAD WITH REAL PROGRESS TRACKING
// =========================================================================
export function uploadMediaFile(
  file: File,
  kind: 'video' | 'thumbnail',
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  if (isSupabaseEnabled && supabase) {
    return (async () => {
      onProgress?.(10);
      const ext = file.name.split('.').pop()?.toLowerCase() || (kind === 'video' ? 'mp4' : 'jpg');
      const storagePath = `${kind}s/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type,
        });
      if (error) throw new Error(error.message);
      onProgress?.(100);
      const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(storagePath);
      return { url: data.publicUrl, path: storagePath };
    })();
  }

  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    const token = getStoredToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress?.(100);
          resolve({ url: data.url, path: data.path });
        } else {
          reject(new Error(data.error || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error('Unexpected server response during upload.'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload.'));
    xhr.send(formData);
  });
}

// =========================================================================
// INQUIRIES
// =========================================================================
export interface InquiryPayload {
  name: string;
  brand: string;
  email: string;
  whatsapp?: string;
  website_or_instagram?: string;
  creative_type: string;
  budget?: string;
  details: string;
}

export async function submitInquiry(payload: InquiryPayload): Promise<{ ok: boolean }> {
  if (isSupabaseEnabled && supabase) {
    const { error } = await supabase.from('inquiries').insert([payload]);
    if (error) throw new Error(error.message);
    return { ok: true };
  }
  await localFetch('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return { ok: true };
}

export async function fetchInquiries(): Promise<Inquiry[]> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data as Inquiry[]) || [];
  }
  return localFetch<Inquiry[]>('/api/inquiries', {}, true);
}

export async function updateInquiry(
  id: string,
  patch: { status?: InquiryStatus; notes?: string }
): Promise<Inquiry> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase
      .from('inquiries')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Inquiry;
  }
  return localFetch<Inquiry>(
    `/api/inquiries/${id}`,
    { method: 'PUT', body: JSON.stringify(patch) },
    true
  );
}

export async function deleteInquiry(id: string): Promise<void> {
  if (isSupabaseEnabled && supabase) {
    const { error } = await supabase.from('inquiries').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await localFetch(`/api/inquiries/${id}`, { method: 'DELETE' }, true);
}

// =========================================================================
// SITE SETTINGS
// =========================================================================
export const DEFAULT_SETTINGS: SiteSettings = {
  budget_options: [
    'Under $1,000',
    '$1,000 – $2,500',
    '$2,500 – $5,000',
    '$5,000 – $10,000',
    '$10,000+',
    "Flexible / Let's discuss",
  ],
  whatsapp_number: '15550192834',
  whatsapp_message: 'Hi ZENTROX, I would like to discuss a creative project for my brand.',
  email: 'zentrox0205@gmail.com',
  instagram_url: 'https://www.instagram.com/zentrox.studio',
  linkedin_url: 'https://linkedin.com/company/zentrox-studio',
};

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_SETTINGS;

    return {
      ...DEFAULT_SETTINGS,
      ...data,
      budget_options: Array.isArray(data.budget_options)
        ? data.budget_options
        : DEFAULT_SETTINGS.budget_options,
      whatsapp_number: data.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number,
      whatsapp_message: data.whatsapp_message || DEFAULT_SETTINGS.whatsapp_message,
      email: data.email || DEFAULT_SETTINGS.email,
      instagram_url: data.instagram_url || DEFAULT_SETTINGS.instagram_url,
      linkedin_url: data.linkedin_url || DEFAULT_SETTINGS.linkedin_url,
    };
  }

  try {
    const result = await localFetch<SiteSettings | null>('/api/settings');

    if (!result || typeof result !== 'object') {
      return DEFAULT_SETTINGS;
    }

    return {
      ...DEFAULT_SETTINGS,
      ...result,
      budget_options: Array.isArray(result.budget_options)
        ? result.budget_options
        : DEFAULT_SETTINGS.budget_options,
      whatsapp_number: result.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number,
      email: result.email || DEFAULT_SETTINGS.email,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function updateSiteSettings(settings: Partial<SiteSettings>): Promise<SiteSettings> {
  if (isSupabaseEnabled && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .upsert({ id: 1, ...settings, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  return localFetch<SiteSettings>(
    '/api/settings',
    { method: 'PUT', body: JSON.stringify(settings) },
    true
  );
}