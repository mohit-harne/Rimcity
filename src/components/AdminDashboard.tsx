import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { PropertyCategory, PropertyItem, PropertyStatus, StorageStatus } from '../lib/types';

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialStorage: StorageStatus;
}

const CATEGORIES: PropertyCategory[] = [
  'Villa & Bungalow',
  'Residential',
  'Plots & Enclave',
  'Commercial',
  'Penthouse',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialAuthenticated,
  initialStorage,
}) => {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [storage, setStorage] = useState<StorageStatus>(initialStorage);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Create form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<PropertyCategory>('Villa & Bungalow');
  const [status, setStatus] = useState<PropertyStatus>('available');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('Camp, Amravati');
  const [area, setArea] = useState('');
  const [beds, setBeds] = useState('');
  const [floors, setFloors] = useState('');
  const [facing, setFacing] = useState('');
  const [sanction, setSanction] = useState('AMC Sanctioned');
  const [highlightsText, setHighlightsText] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [featured, setFeatured] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [filterStatus, setFilterStatus] = useState<'all' | 'available' | 'sold_out'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [detectedEnvKeys, setDetectedEnvKeys] = useState<string[]>([]);

  const fetchInventory = async () => {
    setLoadingList(true);
    try {
      const [propsRes, sessRes] = await Promise.all([
        fetch('/api/properties', { cache: 'no-store' }),
        fetch('/api/admin/session', { cache: 'no-store' }),
      ]);
      if (propsRes.ok) {
        const data = await propsRes.json();
        setProperties(data.properties || []);
      }
      if (sessRes.ok) {
        const s = await sessRes.json();
        setStorage(s.storage);
        if (Array.isArray(s.detectedEnvKeys)) {
          setDetectedEnvKeys(s.detectedEnvKeys);
        }
      }
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (authenticated) {
      fetchInventory();
    }
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImage(true);
    setBannerMsg(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.append('file', file);
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: form,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Failed uploading ${file.name}`);
        }
        uploadedUrls.push(data.url);
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
      setBannerMsg({
        type: 'ok',
        text: `${uploadedUrls.length} image${uploadedUrls.length > 1 ? 's' : ''} uploaded.`,
      });
    } catch (err) {
      setBannerMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const addManualImage = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setManualImageUrl('');
  };

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerMsg(null);
    if (images.length === 0) {
      setBannerMsg({ type: 'err', text: 'Please upload at least one property image.' });
      return;
    }

    setSubmitting(true);
    try {
      const highlights = highlightsText
        .split(/\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/admin/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subtitle,
          category,
          status,
          price,
          location,
          area,
          specs: { beds, floors, facing, sanction },
          highlights,
          description,
          images,
          featured,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not publish property.');
      }

      setProperties((prev) => [data.property, ...prev]);
      setTitle('');
      setSubtitle('');
      setPrice('');
      setArea('');
      setBeds('');
      setFloors('');
      setFacing('');
      setHighlightsText('');
      setDescription('');
      setImages([]);
      setBannerMsg({
        type: 'ok',
        text: `"${data.property.title}" published live to the showcase!`,
      });
    } catch (err) {
      setBannerMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to create property.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (item: PropertyItem) => {
    const nextStatus: PropertyStatus = item.status === 'available' ? 'sold_out' : 'available';
    setBusyId(item.id);
    setBannerMsg(null);
    try {
      const res = await fetch(`/api/admin/properties/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status update failed.');
      setProperties((prev) =>
        prev.map((p) => (p.id === item.id ? data.property : p))
      );
      setBannerMsg({
        type: 'ok',
        text: `Updated "${item.title}" to ${nextStatus === 'available' ? 'AVAILABLE' : 'SOLD OUT'}.`,
      });
    } catch (err) {
      setBannerMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Status update failed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    setBusyId(id);
    setBannerMsg(null);
    try {
      const res = await fetch(`/api/admin/properties/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setProperties((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      setBannerMsg({ type: 'ok', text: 'Property and its uploaded media removed.' });
    } catch (err) {
      setBannerMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const filteredList = useMemo(() => {
    if (filterStatus === 'all') return properties;
    return properties.filter((p) => p.status === filterStatus);
  }, [properties, filterStatus]);

  const counts = useMemo(
    () => ({
      total: properties.length,
      available: properties.filter((p) => p.status === 'available').length,
      soldOut: properties.filter((p) => p.status === 'sold_out').length,
    }),
    [properties]
  );

  // UNAUTHENTICATED LOGIN GATE
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <div className="arch-grid-bg absolute inset-0 opacity-40" />
        <div className="absolute -top-32 left-1/3 h-96 w-96 rounded-full bg-petrol-800/35 blur-[130px]" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel relative z-10 w-full max-w-md rounded-3xl p-7 sm:p-9 shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
        >
          <div className="flex flex-col items-center text-center">
            <BrandMark />
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-brass-400/30 bg-brass-400/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-brass-300">
              <Lock className="h-3.5 w-3.5" />
              <span>Admin Access Only</span>
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold text-alabaster">
              Property Command Center
            </h1>
            <p className="mt-1.5 text-xs text-slate-muted">
              Sign in to upload properties, toggle Available / Sold Out status, or remove listings.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-4 py-3 pr-11 text-sm text-alabaster focus:border-brass-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-muted hover:text-alabaster"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-gradient-to-r from-brass-400 via-brass-300 to-brass-400 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-obsidian shadow-lg transition hover:scale-[1.01] disabled:opacity-60"
            >
              {authLoading ? 'Verifying...' : 'Unlock Admin Portal'}
            </button>
          </form>

          {storage.usingDefaultPassword && (
            <p className="mt-5 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-200/90">
              <strong>Setup Tip:</strong> Currently using default password{' '}
              <code className="font-mono text-brass-300">Rimcity@2026</code>. Set{' '}
              <code className="font-mono">ADMIN_PASSWORD</code> in Vercel Environment Variables
              for production security.
            </p>
          )}

          <div className="mt-6 text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-muted hover:text-brass-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Public Showcase</span>
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-obsidian text-alabaster pb-20">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/85 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <a href="/">
              <BrandMark compact />
            </a>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-brass-400/35 bg-brass-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-brass-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Studio
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-alabaster hover:border-brass-400/50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Live Site</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Storage & Security Health Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  storage.persistent
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                }`}
              >
                <Database className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-muted">
                  24/7 Backend Persistence
                </p>
                <p className="text-sm font-semibold text-alabaster">
                  {storage.mode === 'redis+blob' && 'Upstash Redis + Vercel Blob Connected'}
                  {storage.mode === 'redis-only' && 'Upstash Redis Connected (Add Vercel Blob for Photo Uploads)'}
                  {storage.mode === 'blob-only' && 'Vercel Blob Persistent Store Active'}
                  {storage.mode === 'local' && 'Local Disk Store Active (Dev Mode)'}
                  {storage.mode === 'unconfigured' && 'Vercel Cloud Storage Not Yet Linked'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchInventory}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] text-alabaster/80 hover:border-brass-400"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            <div className="glass-panel rounded-2xl p-4 text-center">
              <p className="font-mono text-[10px] uppercase text-slate-muted">Total</p>
              <p className="mt-1 font-display text-3xl font-semibold text-alabaster">
                {counts.total}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-4 text-center border-emerald-400/25">
              <p className="font-mono text-[10px] uppercase text-emerald-300">Available</p>
              <p className="mt-1 font-display text-3xl font-semibold text-emerald-300">
                {counts.available}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-4 text-center border-rose-400/25">
              <p className="font-mono text-[10px] uppercase text-rose-300">Sold Out</p>
              <p className="mt-1 font-display text-3xl font-semibold text-rose-300">
                {counts.soldOut}
              </p>
            </div>
          </div>
        </div>

        {/* Warning if Vercel Storage or Default Password */}
        {(!storage.persistent || storage.mode === 'redis-only' || storage.usingDefaultPassword) && (
          <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100 space-y-1.5">
            {storage.mode === 'redis-only' && (
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                <div>
                  <p>
                    <strong>Almost complete:</strong> Upstash Redis is connected for property data,
                    so adding/editing/deleting works 24/7. Also verify your{' '}
                    <strong>Vercel Blob</strong> store (<code className="font-mono">BLOB_READ_WRITE_TOKEN</code>)
                    is connected to <strong>Production</strong> in Vercel Dashboard &rarr; Settings &rarr; Environment Variables, then <strong>Redeploy</strong>.
                  </p>
                  {detectedEnvKeys.length > 0 && (
                    <p className="mt-1 font-mono text-[10px] text-amber-200/80">
                      Detected storage env keys: {detectedEnvKeys.join(', ')}
                    </p>
                  )}
                </div>
              </div>
            )}
            {!storage.persistent && (
              <p className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                <span>
                  <strong>Action needed on Vercel:</strong> Connect <strong>Vercel Blob</strong>{' '}
                  (<code className="font-mono">BLOB_READ_WRITE_TOKEN</code>) and optionally{' '}
                  <strong>Upstash Redis</strong> in Vercel Dashboard &rarr; Storage so newly
                  uploaded properties and images persist 24/7 across serverless invocations.
                </span>
              </p>
            )}
            {storage.usingDefaultPassword && (
              <p className="flex items-start gap-2">
                <Lock className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                <span>
                  <strong>Security note:</strong> Set a custom{' '}
                  <code className="font-mono">ADMIN_PASSWORD</code> &amp;{' '}
                  <code className="font-mono">ADMIN_SESSION_SECRET</code> in Vercel Environment
                  Variables before sharing publicly.
                </span>
              </p>
            )}
          </div>
        )}

        {/* Toast Banner */}
        <AnimatePresence>
          {bannerMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
                bannerMsg.type === 'ok'
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
              }`}
            >
              <span>{bannerMsg.text}</span>
              <button type="button" onClick={() => setBannerMsg(null)}>
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Upload & Publish New Property */}
          <section className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-alabaster">
                  Upload New Property
                </h2>
                <p className="text-xs text-slate-muted">
                  Publishes immediately to the live showcase
                </p>
              </div>
              <Sparkles className="h-5 w-5 text-brass-400" />
            </div>

            <form onSubmit={handleCreateProperty} className="space-y-4">
              {/* Image Dropzone */}
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-2">
                  Property Photos *
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brass-400/35 bg-petrol-950/60 p-5 text-center transition hover:border-brass-300 hover:bg-petrol-900/50">
                  <UploadCloud className="h-7 w-7 text-brass-300" />
                  <p className="mt-2 text-xs font-semibold text-alabaster">
                    {uploadingImage
                      ? 'Uploading images...'
                      : 'Click to upload property images (JPG / PNG / WebP)'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-muted">Max 8 MB per photo</p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingImage}
                    onChange={(e) => handleFileUpload(e.target.files)}
                    className="hidden"
                  />
                </label>

                {/* Or paste image URL */}
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="Or paste image URL (e.g. /images/hero-villa.jpg)"
                    className="flex-1 rounded-xl border border-white/15 bg-obsidian/70 px-3 py-2 text-xs text-alabaster focus:border-brass-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addManualImage}
                    className="inline-flex items-center gap-1 rounded-xl border border-brass-400/40 bg-brass-400/15 px-3 py-2 text-xs font-semibold text-brass-300"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>

                {/* Uploaded Image Previews */}
                {images.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {images.map((url, idx) => (
                      <div
                        key={idx}
                        className="group relative aspect-video overflow-hidden rounded-xl border border-white/15 bg-petrol-900"
                      >
                        <img src={url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-rose-300 opacity-0 transition group-hover:opacity-100"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                  Property Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Camp Royal Duplex Villa"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3.5 py-2.5 text-sm text-alabaster focus:border-brass-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                  Subtitle / Architectural Tagline
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Contemporary Corner Residence"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3.5 py-2.5 text-sm text-alabaster focus:border-brass-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                    className="w-full rounded-xl border border-white/15 bg-obsidian/90 px-3 py-2.5 text-sm text-alabaster focus:border-brass-400 focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                    Availability Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                    className="w-full rounded-xl border border-white/15 bg-obsidian/90 px-3 py-2.5 text-sm text-alabaster focus:border-brass-400 focus:outline-none"
                  >
                    <option value="available">Available</option>
                    <option value="sold_out">Sold Out</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                    Price / Rate *
                  </label>
                  <input
                    type="text"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. ₹ 1.65 Cr"
                    className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3.5 py-2.5 text-sm text-alabaster focus:border-brass-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                    Area (Sq. Ft.) *
                  </label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. 2,800 Sq. Ft."
                    className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3.5 py-2.5 text-sm text-alabaster focus:border-brass-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Camp, Amravati"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3.5 py-2.5 text-sm text-alabaster focus:border-brass-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={beds}
                  onChange={(e) => setBeds(e.target.value)}
                  placeholder="Config (e.g. 4 BHK)"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3 py-2 text-xs text-alabaster focus:border-brass-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={floors}
                  onChange={(e) => setFloors(e.target.value)}
                  placeholder="Floors (e.g. G + 1)"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3 py-2 text-xs text-alabaster focus:border-brass-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={facing}
                  onChange={(e) => setFacing(e.target.value)}
                  placeholder="Facing (e.g. East)"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3 py-2 text-xs text-alabaster focus:border-brass-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={sanction}
                  onChange={(e) => setSanction(e.target.value)}
                  placeholder="Sanction (e.g. AMC Approved)"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3 py-2 text-xs text-alabaster focus:border-brass-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                  Highlights (comma or new line separated)
                </label>
                <textarea
                  rows={2}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder="Vastu Compliant, 2-Car Parking, Municipal Sanctioned"
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3.5 py-2 text-xs text-alabaster focus:border-brass-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-brass-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Architectural story, neighborhood highlights, and build specifications..."
                  className="w-full rounded-xl border border-white/15 bg-obsidian/80 px-3.5 py-2 text-xs text-alabaster focus:border-brass-400 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-alabaster/90 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-white/30 accent-brass-400"
                />
                <span>Feature prominently at top of showcase</span>
              </label>

              <button
                type="submit"
                disabled={submitting || uploadingImage}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brass-400 via-brass-300 to-brass-400 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-obsidian shadow-lg transition hover:scale-[1.01] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>{submitting ? 'Publishing...' : 'Publish Property'}</span>
              </button>
            </form>
          </section>

          {/* RIGHT: Live Inventory Manager */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-alabaster">
                Showcase Inventory
              </h2>
              <div className="inline-flex rounded-full border border-white/10 bg-petrol-950 p-1">
                {(['all', 'available', 'sold_out'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterStatus(tab)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase transition ${
                      filterStatus === tab
                        ? 'bg-brass-400 text-obsidian font-bold'
                        : 'text-slate-muted hover:text-alabaster'
                    }`}
                  >
                    {tab === 'all' ? 'All' : tab === 'available' ? 'Available' : 'Sold Out'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3.5">
              {filteredList.map((item) => {
                const isSold = item.status === 'sold_out';
                const isBusy = busyId === item.id;
                return (
                  <motion.div
                    layout
                    key={item.id}
                    className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={item.images[0] || '/images/hero-villa.jpg'}
                        alt={item.title}
                        className={`h-20 w-24 shrink-0 rounded-xl object-cover border border-white/10 ${
                          isSold ? 'grayscale-[45%] brightness-75' : ''
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              isSold
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            }`}
                          >
                            {isSold ? 'SOLD OUT' : 'AVAILABLE'}
                          </span>
                          <span className="font-mono text-[11px] text-brass-300">
                            {item.price}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-xl font-semibold text-alabaster truncate">
                          {item.title}
                        </h3>
                        <p className="flex items-center gap-1.5 text-xs text-slate-muted truncate">
                          <MapPin className="h-3 w-3 shrink-0 text-brass-400" />
                          <span>{item.location}</span>
                          <span>·</span>
                          <span>{item.area}</span>
                        </p>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleStatus(item)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                          isSold
                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                            : 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isSold ? 'Mark Available' : 'Mark Sold Out'}</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteProperty(item.id)}
                            className="rounded-full bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-500"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-full border border-white/15 px-3 py-2 text-xs text-slate-muted"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {filteredList.length === 0 && (
                <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-muted">
                  No properties in this status filter yet.
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
