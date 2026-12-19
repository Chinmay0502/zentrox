import React, { useEffect, useState } from 'react';
import { Eye, Image as ImageIcon, Plus, Trash2, Upload, Video, X } from 'lucide-react';
import { uploadMediaFile } from '../../lib/api';
import type { AspectRatio, Category, Project, ProjectVideo } from '../../types';

interface ProjectEditorModalProps {
  open: boolean;
  project: Project | null;
  categories: Category[];
  onClose: () => void;
  onSave: (payload: Omit<Project, 'id' | 'created_at' | 'updated_at'>, existingId?: string) => Promise<void>;
}

export const ProjectEditorModal: React.FC<ProjectEditorModalProps> = ({
  open,
  project,
  categories,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [brandName, setBrandName] = useState('');
  const [description, setDescription] = useState('');
  const [categorySlugs, setCategorySlugs] = useState<string[]>([]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoStoragePath, setVideoStoragePath] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [thumbnailStoragePath, setThumbnailStoragePath] = useState('');
  const [duration, setDuration] = useState('');
  const [creativeAngle, setCreativeAngle] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(1);
  const [extraVideos, setExtraVideos] = useState<ProjectVideo[]>([]);

  const [videoProgress, setVideoProgress] = useState<number | null>(null);
  const [thumbProgress, setThumbProgress] = useState<number | null>(null);
  const [extraUploadingIdx, setExtraUploadingIdx] = useState<number | null>(null);
  const [extraProgress, setExtraProgress] = useState<number>(0);

  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setShowPreview(false);
    setVideoProgress(null);
    setThumbProgress(null);
    if (project) {
      setTitle(project.title || '');
      setBrandName(project.brand_name || '');
      setDescription(project.description || '');
      setCategorySlugs(project.category_slugs || []);
      setAspectRatio(project.aspect_ratio || '9:16');
      setVideoUrl(project.video_url || '');
      setVideoStoragePath(project.video_storage_path || '');
      setThumbnailUrl(project.thumbnail_url || '');
      setThumbnailStoragePath(project.thumbnail_storage_path || '');
      setDuration(project.duration || '');
      setCreativeAngle(project.creative_angle || '');
      setDeliverablesText((project.deliverables || []).join(', '));
      setIsFeatured(Boolean(project.is_featured));
      setIsPublished(project.is_published !== false);
      setDisplayOrder(project.display_order ?? 1);
      setExtraVideos(project.videos || []);
    } else {
      setTitle('');
      setBrandName('');
      setDescription('');
      setCategorySlugs(categories[0] ? [categories[0].slug] : []);
      setAspectRatio('9:16');
      setVideoUrl('');
      setVideoStoragePath('');
      setThumbnailUrl('');
      setThumbnailStoragePath('');
      setDuration('');
      setCreativeAngle('');
      setDeliverablesText('');
      setIsFeatured(false);
      setIsPublished(true);
      setDisplayOrder(1);
      setExtraVideos([]);
    }
  }, [open, project, categories]);

  if (!open) return null;

  const toggleCategory = (slug: string) => {
    setCategorySlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setVideoProgress(0);
    try {
      const res = await uploadMediaFile(file, 'video', (pct) => setVideoProgress(pct));
      setVideoUrl(res.url);
      setVideoStoragePath(res.path);
    } catch (err: any) {
      setError(err?.message || 'Video upload failed.');
    } finally {
      setTimeout(() => setVideoProgress(null), 500);
      e.target.value = '';
    }
  };

  const handleThumbFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setThumbProgress(0);
    try {
      const res = await uploadMediaFile(file, 'thumbnail', (pct) => setThumbProgress(pct));
      setThumbnailUrl(res.url);
      setThumbnailStoragePath(res.path);
    } catch (err: any) {
      setError(err?.message || 'Thumbnail upload failed.');
    } finally {
      setTimeout(() => setThumbProgress(null), 500);
      e.target.value = '';
    }
  };

  const handleExtraVideoUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setExtraUploadingIdx(idx);
    setExtraProgress(0);
    try {
      const res = await uploadMediaFile(file, 'video', (pct) => setExtraProgress(pct));
      setExtraVideos((prev) =>
        prev.map((item, i) =>
          i === idx
            ? { ...item, video_url: res.url, video_storage_path: res.path }
            : item
        )
      );
    } catch (err: any) {
      setError(err?.message || 'Cut upload failed.');
    } finally {
      setExtraUploadingIdx(null);
      setExtraProgress(0);
      e.target.value = '';
    }
  };

  const addExtraCut = () => {
    setExtraVideos((prev) => [
      ...prev,
      {
        id: `cut-${Date.now()}`,
        label: `Hook Variation ${prev.length + 2}`,
        video_url: '',
        aspect_ratio: aspectRatio,
        duration: '',
      },
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Project title is required.');
      return;
    }
    if (videoProgress !== null || thumbProgress !== null || extraUploadingIdx !== null) {
      setError('Please wait for active file uploads to complete.');
      return;
    }

    setSaving(true);
    try {
      const deliverables = deliverablesText
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean);

      await onSave(
        {
          title: title.trim(),
          brand_name: brandName.trim(),
          description: description.trim(),
          category_slugs: categorySlugs,
          aspect_ratio: aspectRatio,
          video_url: videoUrl.trim(),
          video_storage_path: videoStoragePath,
          thumbnail_url: thumbnailUrl.trim(),
          thumbnail_storage_path: thumbnailStoragePath,
          duration: duration.trim(),
          creative_angle: creativeAngle.trim(),
          deliverables,
          is_featured: isFeatured,
          is_published: isPublished,
          display_order: displayOrder,
          videos: extraVideos.filter((v) => Boolean(v.video_url)),
        },
        project?.id
      );
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[#DEDED8] bg-[#F8F8F6] px-3.5 py-2.5 text-[14px] text-[#111111] outline-none transition-colors focus:border-[#6C3BFF] focus:bg-white';
  const labelCls = 'mb-1.5 block text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#666660]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-[820px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6E6E1] px-6 py-4">
          <div>
            <h2 className="font-display text-[20px] font-bold text-[#111111]">
              {project ? 'Edit Project' : 'Add New Video Project'}
            </h2>
            <p className="text-[12.5px] text-[#777777]">
              Upload MP4/WebM/MOV files, customize thumbnails, and preview before publishing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {videoUrl && (
              <button
                type="button"
                onClick={() => setShowPreview((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E6E1] px-3.5 py-1.5 text-[12.5px] font-medium text-[#111111] transition-colors hover:border-[#111111]"
              >
                <Eye className="h-3.5 w-3.5" />
                {showPreview ? 'Hide Preview' : 'Preview'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-full p-2 text-[#777777] hover:bg-[#F2F2EE] hover:text-[#111111]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {showPreview && videoUrl && (
            <div className="rounded-2xl bg-[#111111] p-5 flex justify-center">
              <video
                src={videoUrl}
                poster={thumbnailUrl || undefined}
                controls
                playsInline
                className={`rounded-xl bg-black ${
                  aspectRatio === '9:16'
                    ? 'max-h-[380px] aspect-[9/16]'
                    : 'w-full max-w-[560px] aspect-[16/9]'
                }`}
              />
            </div>
          )}

          {/* Media Upload Row */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Video Upload */}
            <div className="rounded-xl border border-dashed border-[#D4D4CE] bg-[#FAFAF8] p-4">
              <div className="flex items-center justify-between">
                <span className={labelCls}>
                  <Video className="mr-1.5 inline h-3.5 w-3.5" />
                  Main Video File
                </span>
                {videoUrl && (
                  <span className="text-[11px] font-medium text-emerald-700">Attached</span>
                )}
              </div>
              <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#6C3BFF]">
                <Upload className="h-4 w-4" />
                {videoUrl ? 'Replace Video' : 'Upload Video (MP4 / WebM)'}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                  onChange={handleVideoFile}
                  className="hidden"
                />
              </label>
              {videoProgress !== null && (
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-[#555555]">
                    <span>Uploading video...</span>
                    <span>{videoProgress}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#E6E6E1]">
                    <div
                      className="h-full bg-[#6C3BFF] transition-all duration-150"
                      style={{ width: `${videoProgress}%` }}
                    />
                  </div>
                </div>
              )}
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Or paste video URL..."
                className="mt-3 w-full rounded-lg border border-[#E6E6E1] bg-white px-3 py-1.5 text-[12px] text-[#444440] outline-none focus:border-[#6C3BFF]"
              />
            </div>

            {/* Thumbnail Upload */}
            <div className="rounded-xl border border-dashed border-[#D4D4CE] bg-[#FAFAF8] p-4">
              <div className="flex items-center justify-between">
                <span className={labelCls}>
                  <ImageIcon className="mr-1.5 inline h-3.5 w-3.5" />
                  Thumbnail Image
                </span>
                {thumbnailUrl && (
                  <span className="text-[11px] font-medium text-emerald-700">Attached</span>
                )}
              </div>
              <div className="mt-2 flex items-center gap-3">
                {thumbnailUrl && (
                  <img
                    src={thumbnailUrl}
                    alt="Thumbnail preview"
                    className="h-11 w-11 shrink-0 rounded-lg object-cover border border-[#E6E6E1]"
                  />
                )}
                <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#111111] bg-white px-3 py-2.5 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-white">
                  <Upload className="h-4 w-4" />
                  {thumbnailUrl ? 'Replace' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleThumbFile}
                    className="hidden"
                  />
                </label>
              </div>
              {thumbProgress !== null && (
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-[#555555]">
                    <span>Uploading image...</span>
                    <span>{thumbProgress}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#E6E6E1]">
                    <div
                      className="h-full bg-[#6C3BFF] transition-all duration-150"
                      style={{ width: `${thumbProgress}%` }}
                    />
                  </div>
                </div>
              )}
              <input
                type="text"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="Or paste thumbnail URL..."
                className="mt-3 w-full rounded-lg border border-[#E6E6E1] bg-white px-3 py-1.5 text-[12px] text-[#444440] outline-none focus:border-[#6C3BFF]"
              />
            </div>
          </div>

          {/* Core Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Project Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Botanical Glow Serum"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Brand Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g. LUMIÈRE"
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-2">
                {(['9:16', '16:9'] as AspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`rounded-xl border py-2.5 text-[13px] font-semibold transition-colors ${
                      aspectRatio === ratio
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-[#DEDED8] bg-white text-[#555555] hover:border-[#111111]'
                    }`}
                  >
                    {ratio} {ratio === '9:16' ? 'Portrait' : 'Wide'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls}>Duration (Optional)</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 0:30"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Display Order</label>
              <input
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value) || 1)}
                className={inputCls}
              />
            </div>
          </div>

          {/* Categories */}
          <div>
            <label className={labelCls}>Categories</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected = categorySlugs.includes(cat.slug);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.slug)}
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                      selected
                        ? 'bg-[#6C3BFF] text-white'
                        : 'border border-[#DEDED8] bg-[#F8F8F6] text-[#555555] hover:border-[#111111]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={labelCls}>Short Project Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Concise summary shown on the portfolio card and player modal..."
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Creative Angle (Optional)</label>
              <input
                type="text"
                value={creativeAngle}
                onChange={(e) => setCreativeAngle(e.target.value)}
                placeholder="e.g. Natural daylight mirror hook"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Deliverables (comma-separated)</label>
              <input
                type="text"
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                placeholder="9:16 Master Ad, 3 Opening Hooks"
                className={inputCls}
              />
            </div>
          </div>

          {/* Additional Videos per Project */}
          <div className="border-t border-[#E6E6E1] pt-5">
            <div className="flex items-center justify-between">
              <div>
                <p className={labelCls}>Additional Videos / Cuts (Optional)</p>
                <p className="text-[12px] text-[#777777]">
                  Attach alternate hooks or cutdowns to showcase inside the same project.
                </p>
              </div>
              <button
                type="button"
                onClick={addExtraCut}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDED8] px-3.5 py-1.5 text-[12.5px] font-medium text-[#111111] hover:border-[#111111]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Cut
              </button>
            </div>

            {extraVideos.length > 0 && (
              <div className="mt-3 space-y-3">
                {extraVideos.map((vid, idx) => (
                  <div
                    key={vid.id || idx}
                    className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E6E6E1] bg-[#FAFAF8] p-3"
                  >
                    <input
                      type="text"
                      value={vid.label}
                      onChange={(e) =>
                        setExtraVideos((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                        )
                      }
                      placeholder="Label"
                      className="w-36 rounded-lg border border-[#DEDED8] bg-white px-2.5 py-1.5 text-[12.5px]"
                    />
                    <select
                      value={vid.aspect_ratio}
                      onChange={(e) =>
                        setExtraVideos((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, aspect_ratio: e.target.value as AspectRatio } : x
                          )
                        )
                      }
                      className="rounded-lg border border-[#DEDED8] bg-white px-2 py-1.5 text-[12.5px]"
                    >
                      <option value="9:16">9:16</option>
                      <option value="16:9">16:9</option>
                    </select>
                    <label className="cursor-pointer rounded-lg bg-[#111111] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#6C3BFF]">
                      {extraUploadingIdx === idx
                        ? `${extraProgress}%`
                        : vid.video_url
                        ? 'Replace File'
                        : 'Upload'}
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={(e) => handleExtraVideoUpload(idx, e)}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={vid.video_url}
                      onChange={(e) =>
                        setExtraVideos((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, video_url: e.target.value } : x))
                        )
                      }
                      placeholder="Video URL"
                      className="min-w-[140px] flex-1 rounded-lg border border-[#DEDED8] bg-white px-2.5 py-1.5 text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={() => setExtraVideos((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg p-1.5 text-[#777777] hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove cut"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 border-t border-[#E6E6E1] pt-5">
            <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#111111]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#6C3BFF]"
              />
              Featured in Hero Showcase
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#111111]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#6C3BFF]"
              />
              Published (Visible on Site)
            </label>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] text-red-700">
              {error}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-[#E6E6E1] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#DEDED8] px-6 py-2.5 text-[13.5px] font-medium text-[#444440] hover:border-[#111111]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#111111] px-7 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#6C3BFF] disabled:opacity-60"
            >
              {saving ? 'Saving...' : project ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
