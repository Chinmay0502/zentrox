import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Database,
  Edit3,
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  LogOut,
  MessageCircle,
  Plus,
  Settings,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  changeAdminPassword,
  createCategory,
  createProject,
  DEFAULT_SETTINGS,
  deleteCategory,
  deleteInquiry,
  deleteProject,
  fetchCategories,
  fetchInquiries,
  fetchProjects,
  fetchSiteSettings,
  getBackendMode,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  reorderProjects,
  updateCategory,
  updateInquiry,
  updateProject,
  updateSiteSettings,
} from '../lib/api';
import type {
  AdminUser,
  Category,
  Inquiry,
  InquiryStatus,
  Project,
  SiteSettings,
} from '../types';
import { Logo } from '../components/Logo';
import { ProjectEditorModal } from '../components/admin/ProjectEditorModal';
import { VideoPlayerModal } from '../components/VideoPlayerModal';

type AdminTab = 'projects' | 'categories' | 'inquiries' | 'settings';

export const AdminPage: React.FC = () => {
  const mode = getBackendMode();

  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loginEmail, setLoginEmail] = useState('admin@zentrox.studio');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Projects tab filters & modals
  const [projectCatFilter, setProjectCatFilter] = useState('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  // Categories tab state
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');

  // Inquiries tab state
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<string>('all');

  // Settings tab state
  const [budgetText, setBudgetText] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadAll = async () => {
    setLoadingData(true);
    try {
      const [projs, cats, inqs, setts] = await Promise.all([
        fetchProjects(true),
        fetchCategories(),
        fetchInquiries(),
        fetchSiteSettings(),
      ]);
      setProjects(projs);
      setCategories(cats);
      setInquiries(inqs);
      setSettings(setts);
      setBudgetText((setts.budget_options || []).join('\n'));
    } catch (err: any) {
      showToast(err?.message || 'Failed to load dashboard data.', 'error');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const user = await getCurrentAdmin();
        setAdmin(user);
        if (user) await loadAll();
      } finally {
        setAuthChecking(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const user = await loginAdmin(loginEmail, loginPassword);
      setAdmin(user);
      setLoginPassword('');
      await loadAll();
    } catch (err: any) {
      setLoginError(err?.message || 'Sign-in failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAdmin(null);
    setProjects([]);
    setInquiries([]);
  };

  // ================= PROJECTS ACTIONS =================
  const filteredProjects = useMemo(() => {
    if (projectCatFilter === 'all') return projects;
    return projects.filter((p) => (p.category_slugs || []).includes(projectCatFilter));
  }, [projects, projectCatFilter]);

  const handleSaveProject = async (
    payload: Omit<Project, 'id' | 'created_at' | 'updated_at'>,
    existingId?: string
  ) => {
    if (existingId) {
      const updated = await updateProject(existingId, payload);
      setProjects((prev) => prev.map((p) => (p.id === existingId ? updated : p)));
      showToast('Project updated.');
    } else {
      const created = await createProject(payload);
      setProjects((prev) => [...prev, created]);
      showToast('Project created and saved.');
    }
  };

  const handleTogglePublished = async (proj: Project) => {
    try {
      const updated = await updateProject(proj.id, { is_published: !proj.is_published });
      setProjects((prev) => prev.map((p) => (p.id === proj.id ? updated : p)));
      showToast(updated.is_published ? 'Project published.' : 'Project unpublished.');
    } catch (err: any) {
      showToast(err?.message || 'Update failed.', 'error');
    }
  };

  const handleToggleFeatured = async (proj: Project) => {
    try {
      const updated = await updateProject(proj.id, { is_featured: !proj.is_featured });
      setProjects((prev) => prev.map((p) => (p.id === proj.id ? updated : p)));
      showToast(updated.is_featured ? 'Added to hero featured.' : 'Removed from featured.');
    } catch (err: any) {
      showToast(err?.message || 'Update failed.', 'error');
    }
  };

  const handleMoveProject = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    const next = [...projects];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((p, idx) => ({ ...p, display_order: idx + 1 }));
    setProjects(reindexed);
    try {
      await reorderProjects(reindexed.map((p) => p.id));
      showToast('Display order updated.');
    } catch (err: any) {
      showToast(err?.message || 'Failed to reorder.', 'error');
      await loadAll();
    }
  };

  const handleDeleteProject = async (proj: Project) => {
    if (!window.confirm(`Delete "${proj.title}" permanently?`)) return;
    try {
      await deleteProject(proj.id, proj);
      setProjects((prev) => prev.filter((p) => p.id !== proj.id));
      showToast('Project deleted.');
    } catch (err: any) {
      showToast(err?.message || 'Delete failed.', 'error');
    }
  };

  // ================= CATEGORIES ACTIONS =================
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      const created = await createCategory(newCatName.trim());
      setCategories((prev) => [...prev, created]);
      setNewCatName('');
      showToast('Category added.');
    } catch (err: any) {
      showToast(err?.message || 'Could not add category.', 'error');
    }
  };

  const handleRenameCategory = async (id: string) => {
    if (!editingCatName.trim()) return;
    try {
      const updated = await updateCategory(id, { name: editingCatName.trim() });
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setEditingCatId(null);
      showToast('Category renamed.');
    } catch (err: any) {
      showToast(err?.message || 'Rename failed.', 'error');
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await deleteCategory(cat.id);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      setProjects((prev) =>
        prev.map((p) => ({
          ...p,
          category_slugs: (p.category_slugs || []).filter((s) => s !== cat.slug),
        }))
      );
      showToast('Category removed.');
    } catch (err: any) {
      showToast(err?.message || 'Delete failed.', 'error');
    }
  };

  // ================= INQUIRIES ACTIONS =================
  const filteredInquiries = useMemo(() => {
    if (inquiryStatusFilter === 'all') return inquiries;
    return inquiries.filter((i) => i.status === inquiryStatusFilter);
  }, [inquiries, inquiryStatusFilter]);

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    try {
      const updated = await updateInquiry(id, { status });
      setInquiries((prev) => prev.map((i) => (i.id === id ? updated : i)));
      showToast('Status updated.');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update status.', 'error');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm('Delete this inquiry?')) return;
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      showToast('Inquiry deleted.');
    } catch (err: any) {
      showToast(err?.message || 'Delete failed.', 'error');
    }
  };

  // ================= SETTINGS ACTIONS =================
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const budget_options = budgetText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      const updated = await updateSiteSettings({ ...settings, budget_options });
      setSettings(updated);
      showToast('Settings saved and synced to live site.');
    } catch (err: any) {
      showToast(err?.message || 'Failed to save settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    setPwSaving(true);
    try {
      await changeAdminPassword(currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      showToast('Admin password updated.');
    } catch (err: any) {
      showToast(err?.message || 'Password update failed.', 'error');
    } finally {
      setPwSaving(false);
    }
  };

  const newInquiryCount = inquiries.filter((i) => i.status === 'new').length;

  // Loading session screen
  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F8F6] text-[#777777]">
        Loading Studio Admin...
      </div>
    );
  }

  // Login screen
  if (!admin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F8F6] px-5 py-12">
        <div className="w-full max-w-[420px] rounded-2xl border border-[#E6E6E1] bg-white p-8 shadow-sm sm:p-10">
          <div className="flex items-center justify-between">
            <Logo />
            <span className="rounded-full bg-[#F2F2EE] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#666660]">
              Admin
            </span>
          </div>

          <h1 className="mt-7 font-display text-[26px] font-bold text-[#111111]">
            Studio Sign In
          </h1>
          <p className="mt-1.5 text-[14px] text-[#777777]">
            Manage portfolio videos, categories, inquiries, and budget options.
          </p>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#666660]">
                Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-3 text-[14.5px] text-[#111111] outline-none focus:border-[#6C3BFF] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#666660]">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-3 text-[14.5px] text-[#111111] outline-none focus:border-[#6C3BFF] focus:bg-white"
              />
            </div>

            {loginError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[#111111] py-3.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#6C3BFF] disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-[#E6E6E1] bg-[#FAFAF8] p-3.5 text-[12px] leading-relaxed text-[#666660]">
            <p className="font-semibold text-[#111111] flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-[#6C3BFF]" />
              Backend Mode: {mode === 'supabase' ? 'Supabase Cloud' : 'Local Express Server'}
            </p>
            {mode === 'local-server' ? (
              <p className="mt-1">
                Using real local storage (<code className="rounded bg-[#EAEAE4] px-1 text-[11px]">./uploads</code> &amp; <code className="rounded bg-[#EAEAE4] px-1 text-[11px]">./data/db.json</code>). Credentials come from <code className="rounded bg-[#EAEAE4] px-1 text-[11px]">.env</code> (<code className="rounded bg-[#EAEAE4] px-1 text-[11px]">ADMIN_EMAIL</code> / <code className="rounded bg-[#EAEAE4] px-1 text-[11px]">ADMIN_PASSWORD</code>).
              </p>
            ) : (
              <p className="mt-1">
                Connected to Supabase Auth, Postgres, and Storage.
              </p>
            )}
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#777777] hover:text-[#111111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Live Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#111111]">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-full px-5 py-3 text-[13.5px] font-medium shadow-lg ${
            toast.type === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-[#111111] text-white'
          }`}
        >
          {toast.type === 'error' ? <X className="h-4 w-4" /> : <Check className="h-4 w-4 text-[#A98EFF]" />}
          {toast.text}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E6E6E1] bg-white">
        <div className="container-editorial flex h-[68px] items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="ZENTROX Live Site">
              <Logo />
            </Link>
            <span className="hidden rounded-full bg-[#F2F2EE] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#555555] sm:inline-flex">
              {mode === 'supabase' ? 'Supabase Connected' : 'Local Storage Mode'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden rounded-full border border-[#E6E6E1] px-4 py-1.5 text-[13px] font-medium text-[#444440] hover:border-[#111111] hover:text-[#111111] sm:inline-flex"
            >
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F2EE] px-4 py-1.5 text-[13px] font-medium text-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="container-editorial py-10">
        {/* Heading + Stats */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-[32px] font-bold tracking-[-0.03em] text-[#111111]">
              Portfolio Dashboard
            </h1>
            <p className="mt-1 text-[14.5px] text-[#777777]">
              Signed in as {admin.email}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl border border-[#E6E6E1] bg-white px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                Videos
              </p>
              <p className="font-display text-[20px] font-bold text-[#111111]">
                {projects.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E6E1] bg-white px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                Published
              </p>
              <p className="font-display text-[20px] font-bold text-[#111111]">
                {projects.filter((p) => p.is_published).length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E6E1] bg-white px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                Categories
              </p>
              <p className="font-display text-[20px] font-bold text-[#6C3BFF]">
                {categories.length}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E6E6E1] pb-4">
          {[
            { id: 'projects' as AdminTab, label: 'Videos & Projects', icon: FolderKanban },
            { id: 'categories' as AdminTab, label: 'Categories', icon: Tag },
            { id: 'settings' as AdminTab, label: 'Settings & Budgets', icon: Settings },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-medium transition-colors ${
                tab === id
                  ? 'bg-[#111111] text-white'
                  : 'bg-white text-[#555555] border border-[#E6E6E1] hover:border-[#111111] hover:text-[#111111]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {loadingData ? (
          <div className="py-16 text-center text-[#777777]">Loading data...</div>
        ) : (
          <div className="mt-8">
            {/* ==================== PROJECTS TAB ==================== */}
            {tab === 'projects' && (
              <div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setProjectCatFilter('all')}
                      className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium ${
                        projectCatFilter === 'all'
                          ? 'bg-[#6C3BFF] text-white'
                          : 'border border-[#DEDED8] bg-white text-[#555555]'
                      }`}
                    >
                      All ({projects.length})
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setProjectCatFilter(cat.slug)}
                        className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium ${
                          projectCatFilter === cat.slug
                            ? 'bg-[#6C3BFF] text-white'
                            : 'border border-[#DEDED8] bg-white text-[#555555]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(null);
                      setEditorOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#6C3BFF]"
                  >
                    <Plus className="h-4 w-4" />
                    Upload New Video
                  </button>
                </div>

                {filteredProjects.length === 0 ? (
                  <div className="mt-8 rounded-2xl border border-[#E6E6E1] bg-white p-14 text-center">
                    <p className="font-display text-lg font-semibold">No videos found</p>
                    <p className="mt-1 text-sm text-[#777777]">
                      Click &ldquo;Upload New Video&rdquo; to add your first portfolio piece.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-3">
                    {filteredProjects.map((proj) => {
                      const globalIndex = projects.findIndex((p) => p.id === proj.id);
                      return (
                        <div
                          key={proj.id}
                          className="flex flex-col gap-4 rounded-2xl border border-[#E6E6E1] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <button
                              type="button"
                              onClick={() => setPreviewProject(proj)}
                              className={`relative shrink-0 overflow-hidden rounded-xl bg-[#EAEAE4] ${
                                proj.aspect_ratio === '9:16' ? 'h-20 w-12' : 'h-16 w-28'
                              }`}
                              title="Preview video"
                            >
                              {proj.thumbnail_url ? (
                                <img
                                  src={proj.thumbnail_url}
                                  alt={proj.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-[#777777]">
                                  No img
                                </div>
                              )}
                            </button>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate font-display text-[17px] font-semibold text-[#111111]">
                                  {proj.title}
                                </h3>
                                <span className="rounded-full bg-[#F2F2EE] px-2 py-0.5 text-[10.5px] font-semibold text-[#555555]">
                                  {proj.aspect_ratio}
                                </span>
                                {proj.is_featured && (
                                  <span className="rounded-full bg-[#6C3BFF]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#6C3BFF]">
                                    Featured
                                  </span>
                                )}
                                {!proj.is_published && (
                                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800">
                                    Draft
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-[13px] text-[#777777]">
                                {proj.brand_name || 'No brand'} ·{' '}
                                {(proj.category_slugs || [])
                                  .map(
                                    (s) => categories.find((c) => c.slug === s)?.name || s
                                  )
                                  .join(', ') || 'Uncategorized'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {projectCatFilter === 'all' && (
                              <>
                                <button
                                  type="button"
                                  disabled={globalIndex === 0}
                                  onClick={() => handleMoveProject(globalIndex, -1)}
                                  title="Move up"
                                  className="rounded-lg border border-[#E6E6E1] p-2 text-[#555555] hover:border-[#111111] disabled:opacity-30"
                                >
                                  <ArrowUp className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  disabled={globalIndex === projects.length - 1}
                                  onClick={() => handleMoveProject(globalIndex, 1)}
                                  title="Move down"
                                  className="rounded-lg border border-[#E6E6E1] p-2 text-[#555555] hover:border-[#111111] disabled:opacity-30"
                                >
                                  <ArrowDown className="h-4 w-4" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(proj)}
                              title={proj.is_featured ? 'Unfeature' : 'Feature in hero'}
                              className={`rounded-lg border p-2 transition-colors ${
                                proj.is_featured
                                  ? 'border-[#6C3BFF] bg-[#6C3BFF]/10 text-[#6C3BFF]'
                                  : 'border-[#E6E6E1] text-[#777777] hover:border-[#111111]'
                              }`}
                            >
                              <Star className={`h-4 w-4 ${proj.is_featured ? 'fill-current' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePublished(proj)}
                              title={proj.is_published ? 'Unpublish' : 'Publish'}
                              className="rounded-lg border border-[#E6E6E1] p-2 text-[#555555] hover:border-[#111111]"
                            >
                              {proj.is_published ? (
                                <Eye className="h-4 w-4" />
                              ) : (
                                <EyeOff className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProject(proj);
                                setEditorOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E6E1] px-3 py-2 text-[12.5px] font-medium text-[#111111] hover:border-[#111111]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(proj)}
                              title="Delete project"
                              className="rounded-lg border border-[#E6E6E1] p-2 text-[#777777] hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ==================== CATEGORIES TAB ==================== */}
            {tab === 'categories' && (
              <div className="max-w-[680px]">
                <form onSubmit={handleAddCategory} className="flex gap-3">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New category name (e.g. Fashion & Apparel)"
                    className="flex-1 rounded-xl border border-[#DEDED8] bg-white px-4 py-3 text-[14.5px] outline-none focus:border-[#6C3BFF]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#6C3BFF]"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </form>

                <div className="mt-6 space-y-2.5">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E6E6E1] bg-white px-4 py-3.5"
                    >
                      {editingCatId === cat.id ? (
                        <div className="flex flex-1 items-center gap-2">
                          <input
                            type="text"
                            value={editingCatName}
                            onChange={(e) => setEditingCatName(e.target.value)}
                            className="flex-1 rounded-lg border border-[#DEDED8] px-3 py-1.5 text-[14px] outline-none focus:border-[#6C3BFF]"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleRenameCategory(cat.id)}
                            className="rounded-lg bg-[#111111] px-3 py-1.5 text-[12.5px] font-medium text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCatId(null)}
                            className="rounded-lg border border-[#E6E6E1] px-3 py-1.5 text-[12.5px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <div>
                            <p className="font-medium text-[#111111]">{cat.name}</p>
                            <p className="text-[12px] text-[#777777]">
                              slug: {cat.slug} ·{' '}
                              {(() => {
                                const count = projects.filter((p) => p.category_slugs?.includes(cat.slug)).length;
                                return `${count} ${count === 1 ? 'video' : 'videos'}`;
                              })()}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCatId(cat.id);
                                setEditingCatName(cat.name);
                              }}
                              className="rounded-lg border border-[#E6E6E1] px-3 py-1.5 text-[12.5px] font-medium hover:border-[#111111]"
                            >
                              Rename
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              className="rounded-lg border border-[#E6E6E1] p-2 text-[#777777] hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==================== INQUIRIES TAB ==================== */}
            {tab === 'inquiries' && (
              <div>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'new', 'reviewing', 'replied', 'archived'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setInquiryStatusFilter(status)}
                      className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium capitalize ${
                        inquiryStatusFilter === status
                          ? 'bg-[#6C3BFF] text-white'
                          : 'border border-[#DEDED8] bg-white text-[#555555]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-[#E6E6E1] bg-white p-14 text-center">
                    <p className="font-display text-lg font-semibold">No inquiries yet</p>
                    <p className="mt-1 text-sm text-[#777777]">
                      Submissions from the contact form will appear here immediately.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {filteredInquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-2xl border border-[#E6E6E1] bg-white p-6"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="font-display text-[19px] font-bold text-[#111111]">
                                {inq.brand}
                              </h3>
                              <span className="rounded-full bg-[#F2F2EE] px-2.5 py-0.5 text-[11.5px] font-medium text-[#444440]">
                                {inq.creative_type}
                              </span>
                              {inq.budget && (
                                <span className="rounded-full bg-[#6C3BFF]/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#6C3BFF]">
                                  {inq.budget}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[13.5px] text-[#555555]">
                              {inq.name} ·{' '}
                              <a href={`mailto:${inq.email}`} className="underline hover:text-[#6C3BFF]">
                                {inq.email}
                              </a>
                              {inq.whatsapp && ` · ${inq.whatsapp}`}
                              {inq.website_or_instagram && ` · ${inq.website_or_instagram}`}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) =>
                                handleUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)
                              }
                              className="rounded-lg border border-[#DEDED8] bg-[#F8F8F6] px-3 py-1.5 text-[12.5px] font-medium capitalize"
                            >
                              <option value="new">New</option>
                              <option value="reviewing">Reviewing</option>
                              <option value="replied">Replied</option>
                              <option value="archived">Archived</option>
                            </select>
                            {inq.whatsapp && (
                              <a
                                href={`https://wa.me/${inq.whatsapp.replace(/[^\d]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Message on WhatsApp"
                                className="rounded-lg border border-[#E6E6E1] p-2 text-emerald-700 hover:bg-emerald-50"
                              >
                                <MessageCircle className="h-4 w-4" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(inq.id)}
                              className="rounded-lg border border-[#E6E6E1] p-2 text-[#777777] hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <p className="mt-4 whitespace-pre-wrap rounded-xl bg-[#F8F8F6] p-4 text-[14px] leading-relaxed text-[#333330]">
                          {inq.details}
                        </p>
                        <p className="mt-3 text-[12px] text-[#777777]">
                          Received {new Date(inq.created_at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ==================== SETTINGS TAB ==================== */}
            {tab === 'settings' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveSettings}
                  className="space-y-5 rounded-2xl border border-[#E6E6E1] bg-white p-6 lg:col-span-7 sm:p-8"
                >
                  <div>
                    <h2 className="font-display text-[20px] font-bold">
                      Contact &amp; Budget Options
                    </h2>
                    <p className="mt-1 text-[13.5px] text-[#777777]">
                      Changes sync instantly to your public contact form and footer links.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wider text-[#666660]">
                      Project Budget Options (one per line)
                    </label>
                    <textarea
                      rows={6}
                      value={budgetText}
                      onChange={(e) => setBudgetText(e.target.value)}
                      className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-3 text-[14px] outline-none focus:border-[#6C3BFF] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wider text-[#666660]">
                        Studio Email
                      </label>
                      <input
                        type="email"
                        value={settings.email}
                        onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                        className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-2.5 text-[14px] outline-none focus:border-[#6C3BFF] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wider text-[#666660]">
                        WhatsApp Number (digits only)
                      </label>
                      <input
                        type="text"
                        value={settings.whatsapp_number}
                        onChange={(e) =>
                          setSettings({ ...settings, whatsapp_number: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-2.5 text-[14px] outline-none focus:border-[#6C3BFF] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wider text-[#666660]">
                      Default WhatsApp Message
                    </label>
                    <input
                      type="text"
                      value={settings.whatsapp_message}
                      onChange={(e) =>
                        setSettings({ ...settings, whatsapp_message: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-2.5 text-[14px] outline-none focus:border-[#6C3BFF] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wider text-[#666660]">
                        Instagram URL
                      </label>
                      <input
                        type="url"
                        value={settings.instagram_url}
                        onChange={(e) =>
                          setSettings({ ...settings, instagram_url: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-2.5 text-[14px] outline-none focus:border-[#6C3BFF] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[11.5px] font-semibold uppercase tracking-wider text-[#666660]">
                        LinkedIn URL
                      </label>
                      <input
                        type="url"
                        value={settings.linkedin_url}
                        onChange={(e) =>
                          setSettings({ ...settings, linkedin_url: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-2.5 text-[14px] outline-none focus:border-[#6C3BFF] focus:bg-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="rounded-full bg-[#111111] px-7 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#6C3BFF] disabled:opacity-60"
                  >
                    {savingSettings ? 'Saving...' : 'Save Site Settings'}
                  </button>
                </form>

                <div className="space-y-6 lg:col-span-5">
                  <form
                    onSubmit={handleChangePassword}
                    className="space-y-4 rounded-2xl border border-[#E6E6E1] bg-white p-6 sm:p-7"
                  >
                    <h3 className="font-display text-[18px] font-bold">Change Admin Password</h3>
                    {mode === 'local-server' && (
                      <input
                        type="password"
                        required
                        value={currentPw}
                        onChange={(e) => setCurrentPw(e.target.value)}
                        placeholder="Current password"
                        className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-2.5 text-[14px] outline-none focus:border-[#6C3BFF]"
                      />
                    )}
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="New password (min. 8 characters)"
                      className="w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-4 py-2.5 text-[14px] outline-none focus:border-[#6C3BFF]"
                    />
                    <button
                      type="submit"
                      disabled={pwSaving}
                      className="rounded-full border border-[#111111] px-6 py-2.5 text-[13.5px] font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-white disabled:opacity-60"
                    >
                      {pwSaving ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>

                  <div className="rounded-2xl border border-[#E6E6E1] bg-[#FAFAF8] p-6 text-[13.5px] leading-relaxed text-[#555555]">
                    <p className="font-display text-[16px] font-bold text-[#111111]">
                      Cloud Storage Status
                    </p>
                    <p className="mt-2">
                      Active mode:{' '}
                      <strong className="text-[#111111]">
                        {mode === 'supabase' ? 'Supabase Cloud' : 'Local Express Storage'}
                      </strong>
                    </p>
                    {mode === 'local-server' ? (
                      <p className="mt-2">
                        Uploaded videos and thumbnails are stored on disk under{' '}
                        <code className="rounded bg-[#EAEAE4] px-1.5 py-0.5 text-[12px]">
                          ./uploads
                        </code>{' '}
                        and metadata is saved to{' '}
                        <code className="rounded bg-[#EAEAE4] px-1.5 py-0.5 text-[12px]">
                          ./data/db.json
                        </code>
                        . To switch to Supabase Cloud for production hosting, follow{' '}
                        <code className="rounded bg-[#EAEAE4] px-1.5 py-0.5 text-[12px]">
                          README.md
                        </code>{' '}
                        and run{' '}
                        <code className="rounded bg-[#EAEAE4] px-1.5 py-0.5 text-[12px]">
                          supabase/schema.sql
                        </code>
                        .
                      </p>
                    ) : (
                      <p className="mt-2">
                        All uploads, database records, and auth sessions are securely handled by your Supabase project with Row Level Security.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <ProjectEditorModal
        open={editorOpen}
        project={editingProject}
        categories={categories}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveProject}
      />

      <VideoPlayerModal
        project={previewProject}
        categories={categories}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
};
