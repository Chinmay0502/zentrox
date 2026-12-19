import express from 'express';
import cors from 'cors';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// Load .env manually without extra dependency
function loadEnvFile() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}
loadEnvFile();

const PORT = Number(process.env.PORT || 3001);
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@zentrox.studio').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'zentrox-admin-2026';
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  crypto.createHash('sha256').update(`zentrox-local-${ROOT}-${ADMIN_PASSWORD}`).digest('hex');

const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const UPLOADS_DIR = path.join(ROOT, 'uploads');
const VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos');
const THUMBS_DIR = path.join(UPLOADS_DIR, 'thumbnails');
const SEED_DIR = path.join(UPLOADS_DIR, 'seed');

for (const dir of [DATA_DIR, UPLOADS_DIR, VIDEOS_DIR, THUMBS_DIR, SEED_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

// Password hashing helper (scrypt)
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// Signed stateless session token (HMAC-SHA256)
function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createInitialDb() {
  const now = new Date().toISOString();
  return {
    admin: {
      email: ADMIN_EMAIL,
      passwordHash: hashPassword(ADMIN_PASSWORD),
      updatedAt: now,
    },
    categories: [
      { id: 'cat-ugc', name: 'UGC Ads', slug: 'ugc-ads', display_order: 1, created_at: now },
      { id: 'cat-ai', name: 'AI Commercials', slug: 'ai-commercials', display_order: 2, created_at: now },
      { id: 'cat-product', name: 'Product Videos', slug: 'product-videos', display_order: 3, created_at: now },
      { id: 'cat-beauty', name: 'Beauty & Skincare', slug: 'beauty-skincare', display_order: 4, created_at: now },
      { id: 'cat-lifestyle', name: 'Lifestyle', slug: 'lifestyle', display_order: 5, created_at: now },
      { id: 'cat-food', name: 'Food & Beverage', slug: 'food-beverage', display_order: 6, created_at: now },
    ],
    projects: [
      {
        id: 'proj-glowmist',
        title: 'Radiance Glow Serum',
        brand_name: 'GLOWMIST',
        description:
          'Sunlit creator-led UGC video highlighting lightweight serum texture and natural skin radiance for paid social campaigns.',
        category_slugs: ['ugc-ads', 'beauty-skincare'],
        aspect_ratio: '9:16',
        video_url: '/uploads/seed/zentrox-2.mp4',
        video_storage_path: '',
        thumbnail_url: '/uploads/seed/zentrox-2-thumb.jpg',
        thumbnail_storage_path: '',
        duration: '0:10',
        is_featured: true,
        is_published: true,
        display_order: 1,
        creative_angle: 'Soft daylight mirror moment + genuine product hold',
        deliverables: ['9:16 Vertical Ad', 'Creator Hook Cut', 'Paid Social Ready'],
        videos: [],
        created_at: now,
        updated_at: now,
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
        video_storage_path: '',
        thumbnail_url: '/uploads/seed/zentrox-5-thumb.jpg',
        thumbnail_storage_path: '',
        duration: '0:06',
        is_featured: true,
        is_published: true,
        display_order: 2,
        creative_angle: 'Bold packaging reveal + tactile chocolate snap finish',
        deliverables: ['16:9 Commercial Cut', 'Macro Product Shot', 'Social Ad Ready'],
        videos: [],
        created_at: now,
        updated_at: now,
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
        video_storage_path: '',
        thumbnail_url: '/uploads/seed/zentrox-3-thumb.jpg',
        thumbnail_storage_path: '',
        duration: '0:10',
        is_featured: false,
        is_published: true,
        display_order: 3,
        creative_angle: 'Hands-on unboxing hook + glowing LED hero close-up',
        deliverables: ['9:16 Vertical Ad', 'Product Hero Cut', 'Reels & TikTok Ready'],
        videos: [],
        created_at: now,
        updated_at: now,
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
        video_storage_path: '',
        thumbnail_url: '/uploads/seed/zentrox-4-thumb.jpg',
        thumbnail_storage_path: '',
        duration: '0:10',
        is_featured: true,
        is_published: true,
        display_order: 4,
        creative_angle: 'Interactive touch-on moment + warm ambient room mood',
        deliverables: ['16:9 Hero Commercial', 'Lifestyle Showcase', 'Web Banner Loop'],
        videos: [],
        created_at: now,
        updated_at: now,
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
        video_storage_path: '',
        thumbnail_url: '/uploads/seed/zentrox-1-thumb.jpg',
        thumbnail_storage_path: '',
        duration: '0:10',
        is_featured: false,
        is_published: true,
        display_order: 5,
        creative_angle: 'Natural daylight creator presentation + jar close-up',
        deliverables: ['9:16 Full HD 1080p', 'UGC Story Format', 'Paid Social Ready'],
        videos: [],
        created_at: now,
        updated_at: now,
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
        video_storage_path: '',
        thumbnail_url: '/uploads/seed/zentrox-6-thumb.jpg',
        thumbnail_storage_path: '',
        duration: '0:06',
        is_featured: false,
        is_published: true,
        display_order: 6,
        creative_angle: 'Dynamic lens reveal in sunlit modern city setting',
        deliverables: ['16:9 Commercial Spot', 'Brand Lookbook Cut', 'Hero Web Ready'],
        videos: [],
        created_at: now,
        updated_at: now,
      },
    ],
    inquiries: [],
    settings: {
      budget_options: [
        'Under $1,000',
        '$1,000 – $2,500',
        '$2,500 – $5,000',
        '$5,000 – $10,000',
        '$10,000+',
        "Flexible / Let's discuss",
      ],
      whatsapp_number: '15550192834',
      whatsapp_message:
        'Hi ZENTROX, I would like to discuss a creative project for my brand.',
      email: 'zentrox0205@gmail.com',
      instagram_url: 'https://instagram.com/zentrox.studio',
      linkedin_url: 'https://linkedin.com/company/zentrox-studio',
      updated_at: now,
    },
  };
}

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    writeDb(initial);
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDb(data) {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

// Safely remove a local uploaded file (never deletes seed files outside uploads/videos or uploads/thumbnails)
function deleteLocalUpload(publicUrl) {
  if (!publicUrl || typeof publicUrl !== 'string') return;
  if (!publicUrl.startsWith('/uploads/videos/') && !publicUrl.startsWith('/uploads/thumbnails/')) {
    return;
  }
  const resolved = path.resolve(ROOT, publicUrl.slice(1));
  if (!resolved.startsWith(VIDEOS_DIR) && !resolved.startsWith(THUMBS_DIR)) return;
  try {
    if (fs.existsSync(resolved)) fs.unlinkSync(resolved);
  } catch (err) {
    console.warn('Could not delete file:', resolved, err.message);
  }
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const isVideo = file.mimetype.startsWith('video/') || file.fieldname === 'video';
    cb(null, isVideo ? VIDEOS_DIR : THUMBS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || (file.mimetype.startsWith('video/') ? '.mp4' : '.png');
    const safeExt = ext.replace(/[^a-z0-9.]/g, '');
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 250 * 1024 * 1024 }, // 250MB max video upload
  fileFilter: (req, file, cb) => {
    const allowed = [
      'video/mp4',
      'video/webm',
      'video/quicktime',
      'video/x-m4v',
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}`));
    }
  },
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Stream /uploads with proper byte-range support for smooth MP4 playback & seeking
app.use('/uploads', (req, res, next) => {
  const safePath = path.normalize(req.path).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(UPLOADS_DIR, safePath);
  if (!fullPath.startsWith(UPLOADS_DIR) || !fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'Media file not found' });
  }
  const stat = fs.statSync(fullPath);
  if (stat.isDirectory()) return res.status(403).end();

  const ext = path.extname(fullPath).toLowerCase();
  const mimeMap = {
    '.mp4': 'video/mp4',
    '.m4v': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
  };
  const contentType = mimeMap[ext] || 'application/octet-stream';

  const range = req.headers.range;
  if (range && contentType.startsWith('video/')) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
    if (start >= stat.size || end >= stat.size) {
      res.status(416).setHeader('Content-Range', `bytes */${stat.size}`);
      return res.end();
    }
    const chunkSize = end - start + 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
    });
    fs.createReadStream(fullPath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400',
    });
    fs.createReadStream(fullPath).pipe(res);
  }
});

// Auth middleware
function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
  }
  req.admin = payload;
  next();
}

// Optional email notification helper (Resend)
async function sendInquiryNotification(inquiry) {
  const resendKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.INQUIRY_NOTIFY_EMAIL;
  if (!resendKey || !notifyEmail) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'ZENTROX Studio <inquiries@zentrox.studio>',
        to: [notifyEmail],
        reply_to: inquiry.email,
        subject: `New Inquiry: ${inquiry.brand} (${inquiry.creative_type})`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;color:#111;max-width:560px">
            <h2>New ZENTROX Project Inquiry</h2>
            <p><strong>${inquiry.name}</strong> from <strong>${inquiry.brand}</strong></p>
            <p>Email: ${inquiry.email}<br/>WhatsApp: ${inquiry.whatsapp || '—'}<br/>Website/IG: ${inquiry.website_or_instagram || '—'}<br/>Creative Type: ${inquiry.creative_type}<br/>Budget: ${inquiry.budget || 'Not specified'}</p>
            <p style="background:#f8f8f6;padding:12px;border-radius:8px;white-space:pre-wrap">${inquiry.details}</p>
          </div>
        `,
      }),
    });
    return res.ok;
  } catch (err) {
    console.warn('Email notification failed:', err.message);
    return false;
  }
}

// =================== HEALTH ===================
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: 'local-server' });
});

// =================== AUTH ===================
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const db = readDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  if (normalizedEmail !== db.admin.email.toLowerCase() || !verifyPassword(String(password), db.admin.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = signToken({
    role: 'admin',
    email: db.admin.email,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  res.json({ token, user: { email: db.admin.email } });
});

app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({ user: { email: req.admin.email } });
});

app.post('/api/auth/change-password', requireAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  const db = readDb();
  if (!verifyPassword(String(currentPassword), db.admin.passwordHash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  db.admin.passwordHash = hashPassword(String(newPassword));
  db.admin.updatedAt = new Date().toISOString();
  writeDb(db);
  res.json({ ok: true });
});

// =================== PUBLIC PORTFOLIO & SETTINGS ===================
app.get('/api/projects', (req, res) => {
  const db = readDb();
  const includeAll = req.query.all === 'true';
  if (includeAll) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const payload = verifyToken(token);
    if (!payload || payload.role !== 'admin') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  }
  const list = [...db.projects]
    .filter((p) => (includeAll ? true : p.is_published))
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || b.created_at.localeCompare(a.created_at));
  res.json(list);
});

app.get('/api/projects/:id', (req, res) => {
  const db = readDb();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (!project.is_published) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const payload = verifyToken(token);
    if (!payload || payload.role !== 'admin') {
      return res.status(404).json({ error: 'Project not found.' });
    }
  }
  res.json(project);
});

app.get('/api/categories', (_req, res) => {
  const db = readDb();
  const list = [...db.categories].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  res.json(list);
});

app.get('/api/settings', (_req, res) => {
  const db = readDb();
  res.json(db.settings);
});

// =================== ADMIN UPLOAD ===================
app.post('/api/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided.' });
  }
  const isVideo = req.file.mimetype.startsWith('video/');
  const subdir = isVideo ? 'videos' : 'thumbnails';
  const url = `/uploads/${subdir}/${req.file.filename}`;
  res.json({
    url,
    path: url,
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
});

// =================== ADMIN PROJECTS CRUD ===================
app.post('/api/projects', requireAdmin, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  if (!body.title || !String(body.title).trim()) {
    return res.status(400).json({ error: 'Project title is required.' });
  }
  const now = new Date().toISOString();
  const maxOrder = db.projects.reduce((max, p) => Math.max(max, p.display_order ?? 0), 0);
  const project = {
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    title: String(body.title).trim(),
    brand_name: String(body.brand_name || '').trim(),
    description: String(body.description || '').trim(),
    category_slugs: Array.isArray(body.category_slugs) ? body.category_slugs : [],
    aspect_ratio: body.aspect_ratio === '16:9' ? '16:9' : '9:16',
    video_url: String(body.video_url || '').trim(),
    video_storage_path: String(body.video_storage_path || '').trim(),
    thumbnail_url: String(body.thumbnail_url || '').trim(),
    thumbnail_storage_path: String(body.thumbnail_storage_path || '').trim(),
    duration: String(body.duration || '').trim(),
    is_featured: Boolean(body.is_featured),
    is_published: body.is_published !== false,
    display_order: typeof body.display_order === 'number' ? body.display_order : maxOrder + 1,
    creative_angle: String(body.creative_angle || '').trim(),
    deliverables: Array.isArray(body.deliverables) ? body.deliverables : [],
    videos: Array.isArray(body.videos) ? body.videos : [],
    created_at: now,
    updated_at: now,
  };
  db.projects.push(project);
  writeDb(db);
  res.status(201).json(project);
});

app.put('/api/projects/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found.' });
  const existing = db.projects[idx];
  const body = req.body || {};

  // Delete replaced local files if URL changed
  if (body.video_url !== undefined && body.video_url !== existing.video_url) {
    deleteLocalUpload(existing.video_url);
  }
  if (body.thumbnail_url !== undefined && body.thumbnail_url !== existing.thumbnail_url) {
    deleteLocalUpload(existing.thumbnail_url);
  }

  const updated = {
    ...existing,
    title: body.title !== undefined ? String(body.title).trim() : existing.title,
    brand_name: body.brand_name !== undefined ? String(body.brand_name).trim() : existing.brand_name,
    description: body.description !== undefined ? String(body.description).trim() : existing.description,
    category_slugs: Array.isArray(body.category_slugs) ? body.category_slugs : existing.category_slugs,
    aspect_ratio:
      body.aspect_ratio === '16:9' || body.aspect_ratio === '9:16'
        ? body.aspect_ratio
        : existing.aspect_ratio,
    video_url: body.video_url !== undefined ? String(body.video_url).trim() : existing.video_url,
    video_storage_path:
      body.video_storage_path !== undefined ? String(body.video_storage_path).trim() : existing.video_storage_path,
    thumbnail_url: body.thumbnail_url !== undefined ? String(body.thumbnail_url).trim() : existing.thumbnail_url,
    thumbnail_storage_path:
      body.thumbnail_storage_path !== undefined
        ? String(body.thumbnail_storage_path).trim()
        : existing.thumbnail_storage_path,
    duration: body.duration !== undefined ? String(body.duration).trim() : existing.duration,
    is_featured: body.is_featured !== undefined ? Boolean(body.is_featured) : existing.is_featured,
    is_published: body.is_published !== undefined ? Boolean(body.is_published) : existing.is_published,
    display_order: typeof body.display_order === 'number' ? body.display_order : existing.display_order,
    creative_angle: body.creative_angle !== undefined ? String(body.creative_angle).trim() : existing.creative_angle,
    deliverables: Array.isArray(body.deliverables) ? body.deliverables : existing.deliverables,
    videos: Array.isArray(body.videos) ? body.videos : existing.videos,
    updated_at: new Date().toISOString(),
  };

  db.projects[idx] = updated;
  writeDb(db);
  res.json(updated);
});

app.post('/api/projects/reorder', requireAdmin, (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  const db = readDb();
  const orderMap = new Map(orderedIds.map((id, index) => [id, index + 1]));
  db.projects = db.projects.map((p) =>
    orderMap.has(p.id) ? { ...p, display_order: orderMap.get(p.id), updated_at: new Date().toISOString() } : p
  );
  writeDb(db);
  res.json({ ok: true });
});

app.delete('/api/projects/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const existing = db.projects.find((p) => p.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Project not found.' });

  deleteLocalUpload(existing.video_url);
  deleteLocalUpload(existing.thumbnail_url);
  for (const extra of existing.videos || []) {
    deleteLocalUpload(extra.video_url);
    deleteLocalUpload(extra.thumbnail_url);
  }

  db.projects = db.projects.filter((p) => p.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

// =================== ADMIN CATEGORIES CRUD ===================
app.post('/api/categories', requireAdmin, (req, res) => {
  const db = readDb();
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Category name is required.' });
  const slug = slugify(req.body?.slug || name);
  if (!slug) return res.status(400).json({ error: 'Invalid category name.' });
  if (db.categories.some((c) => c.slug === slug)) {
    return res.status(409).json({ error: 'A category with that name already exists.' });
  }
  const maxOrder = db.categories.reduce((max, c) => Math.max(max, c.display_order ?? 0), 0);
  const category = {
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    name,
    slug,
    display_order: maxOrder + 1,
    created_at: new Date().toISOString(),
  };
  db.categories.push(category);
  writeDb(db);
  res.status(201).json(category);
});

app.put('/api/categories/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.categories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Category not found.' });
  const existing = db.categories[idx];
  const name = req.body?.name !== undefined ? String(req.body.name).trim() : existing.name;
  if (!name) return res.status(400).json({ error: 'Category name is required.' });
  const nextSlug = req.body?.slug !== undefined ? slugify(req.body.slug) : existing.slug;
  if (nextSlug !== existing.slug && db.categories.some((c) => c.slug === nextSlug)) {
    return res.status(409).json({ error: 'Slug already in use.' });
  }
  // Keep projects synced if slug changes
  if (nextSlug !== existing.slug) {
    db.projects = db.projects.map((p) => ({
      ...p,
      category_slugs: (p.category_slugs || []).map((s) => (s === existing.slug ? nextSlug : s)),
    }));
  }
  db.categories[idx] = {
    ...existing,
    name,
    slug: nextSlug,
    display_order:
      typeof req.body?.display_order === 'number' ? req.body.display_order : existing.display_order,
  };
  writeDb(db);
  res.json(db.categories[idx]);
});

app.delete('/api/categories/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const existing = db.categories.find((c) => c.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });
  db.categories = db.categories.filter((c) => c.id !== req.params.id);
  db.projects = db.projects.map((p) => ({
    ...p,
    category_slugs: (p.category_slugs || []).filter((s) => s !== existing.slug),
  }));
  writeDb(db);
  res.json({ ok: true });
});

// =================== INQUIRIES ===================
app.post('/api/inquiries', async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || '').trim();
  const brand = String(body.brand || '').trim();
  const email = String(body.email || '').trim();
  const details = String(body.details || '').trim();
  const creative_type = String(body.creative_type || '').trim();

  if (!name || !brand || !email || !details || !creative_type) {
    return res.status(400).json({ error: 'Please complete all required fields.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const db = readDb();
  const inquiry = {
    id: `inq-${crypto.randomUUID().slice(0, 8)}`,
    name,
    brand,
    email,
    whatsapp: String(body.whatsapp || '').trim(),
    website_or_instagram: String(body.website_or_instagram || '').trim(),
    creative_type,
    budget: String(body.budget || '').trim(),
    details,
    status: 'new',
    notes: '',
    created_at: new Date().toISOString(),
  };

  db.inquiries.unshift(inquiry);
  writeDb(db);

  const emailSent = await sendInquiryNotification(inquiry);
  res.status(201).json({ ...inquiry, emailSent });
});

app.get('/api/inquiries', requireAdmin, (_req, res) => {
  const db = readDb();
  res.json(db.inquiries);
});

app.put('/api/inquiries/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.inquiries.findIndex((i) => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Inquiry not found.' });
  const existing = db.inquiries[idx];
  const validStatuses = ['new', 'reviewing', 'replied', 'archived'];
  db.inquiries[idx] = {
    ...existing,
    status: validStatuses.includes(req.body?.status) ? req.body.status : existing.status,
    notes: req.body?.notes !== undefined ? String(req.body.notes) : existing.notes,
  };
  writeDb(db);
  res.json(db.inquiries[idx]);
});

app.delete('/api/inquiries/:id', requireAdmin, (req, res) => {
  const db = readDb();
  db.inquiries = db.inquiries.filter((i) => i.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

// =================== ADMIN SETTINGS ===================
app.put('/api/settings', requireAdmin, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  db.settings = {
    budget_options: Array.isArray(body.budget_options)
      ? body.budget_options.map((v) => String(v).trim()).filter(Boolean)
      : db.settings.budget_options,
    whatsapp_number:
      body.whatsapp_number !== undefined
        ? String(body.whatsapp_number).replace(/[^\d]/g, '')
        : db.settings.whatsapp_number,
    whatsapp_message:
      body.whatsapp_message !== undefined ? String(body.whatsapp_message).trim() : db.settings.whatsapp_message,
    email: body.email !== undefined ? String(body.email).trim() : db.settings.email,
    instagram_url:
      body.instagram_url !== undefined ? String(body.instagram_url).trim() : db.settings.instagram_url,
    linkedin_url:
      body.linkedin_url !== undefined ? String(body.linkedin_url).trim() : db.settings.linkedin_url,
    updated_at: new Date().toISOString(),
  };
  writeDb(db);
  res.json(db.settings);
});

// Error handler (including Multer limits)
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'File exceeds the 250MB upload limit.' });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Server error.' });
  }
});

// Serve built frontend in production
const DIST_DIR = path.join(ROOT, 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\n  ZENTROX API Server running at http://localhost:${PORT}`);
  console.log(`  Admin Email: ${ADMIN_EMAIL}`);
  console.log(`  Media Storage: ${UPLOADS_DIR}\n`);
});
