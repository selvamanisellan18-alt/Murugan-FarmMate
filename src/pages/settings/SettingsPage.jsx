import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Palette,
  Phone,
  Save,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { applyTheme, getSavedThemeId, THEME_PRESETS } from '../../config/theme';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

// Helper to resize & compress image files to compact base64 data URI (under 40KB)
function processImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select an image file (PNG, JPG, WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to load image.'));
      img.onload = () => {
        const targetSize = 256;
        const width = img.width;
        const height = img.height;

        // Crop to square from center
        const minDim = Math.min(width, height);
        const startX = (width - minDim) / 2;
        const startY = (height - minDim) / 2;

        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }

        ctx.drawImage(img, startX, startY, minDim, minDim, 0, 0, targetSize, targetSize);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function SettingsPage() {
  const { user, updateUserProfile, changePassword, updateUserEmail, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  // Active section tab: 'profile' | 'security' | 'workspace'
  const [activeTab, setActiveTab] = useState('profile');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(getSavedThemeId);

  function handleThemeSelect(themeId) {
    applyTheme(themeId);
    setSelectedTheme(themeId);
    toast.success(`Theme updated to ${THEME_PRESETS[themeId]?.name || themeId}`);
  }

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [photoPreview, setPhotoPreview] = useState(user?.photoURL || '');
  const [emailPasswordConfirm, setEmailPasswordConfirm] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Avatar Upload Handler
  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUri = await processImageFile(file);
      setPhotoPreview(dataUri);
      await updateUserProfile({ photoURL: dataUri });
      toast.success('Profile picture updated successfully!');
    } catch (err) {
      toast.error(err?.message || 'Failed to update profile photo.');
    } finally {
      e.target.value = '';
    }
  }

  // Remove Photo Handler
  async function handleRemovePhoto() {
    try {
      setPhotoPreview('');
      await updateUserProfile({ photoURL: '' });
      toast.success('Profile picture removed.');
    } catch (err) {
      toast.error(err?.message || 'Failed to remove photo.');
    }
  }

  // Unified Save Profile Handler (Name, Phone, and optional Email)
  async function handleSaveProfile(e) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      toast.error('Full name cannot be empty.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setSavingProfile(true);
    try {
      // 1. If email changed, update email first
      if (cleanEmail !== user?.email?.toLowerCase()) {
        if (!emailPasswordConfirm) {
          toast.error('Please enter your current password to confirm email change.');
          setSavingProfile(false);
          return;
        }
        await updateUserEmail({
          newEmail: cleanEmail,
          currentPassword: emailPasswordConfirm,
        });
        setEmailPasswordConfirm('');
      }

      // 2. Update name, phone, photo
      await updateUserProfile({
        name: cleanName,
        phone: cleanPhone,
        photoURL: photoPreview,
      });

      toast.success('Profile details saved successfully!');
    } catch (err) {
      toast.error(err?.message || 'Failed to save changes.');
    } finally {
      setSavingProfile(false);
    }
  }

  // Password Change Handler
  async function handleChangePassword(e) {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword,
        newPassword,
      });
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err?.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  }

  const initial = (name || user?.name || user?.email || 'M')[0].toUpperCase();
  const isEmailChanged = email.trim().toLowerCase() !== user?.email?.toLowerCase();

  return (
    <div className="space-y-4 pb-14">
      {/* 1. Header Card with User Avatar & Identity (No duplicate forms) */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          {/* Avatar with Camera Button */}
          <div className="relative shrink-0">
            <div className="flex h-20 w-20 items-center justify-center rounded-full overflow-hidden bg-slate-100 ring-4 ring-emerald-500/15 shadow-sm">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt={name || 'User'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl font-black text-emerald-800">{initial}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-md transition hover:scale-105 active:scale-95 cursor-pointer"
              title="Upload photo"
              aria-label="Upload photo"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          {/* User Details & Status */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)] truncate">
                  {name || user?.name || 'Farm Member'}
                </h2>
                <p className="text-xs text-[var(--text-muted)] truncate">{user?.email}</p>
              </div>

              {photoPreview && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="self-center sm:self-auto inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 active:scale-95 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove Photo
                </button>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800 border border-emerald-200">
                <Check className="h-3 w-3 text-emerald-600" />
                Active Farm Member
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
                Murugan FarmMate
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated App Language Card in Settings Module */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl shadow-2xs"
              style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)] leading-tight">
                {language === 'ta' ? 'பயன்பாட்டு மொழி (Language)' : 'Choose Language'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {language === 'ta'
                  ? 'முழு பயன்பாட்டுக்குமான மொழியை மாற்றவும்'
                  : 'Select English or தமிழ் (Tamil) for the whole farm app'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setLanguage('en');
                toast.success('Language switched to English');
              }}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                language === 'en'
                  ? 'bg-[var(--primary)] text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="font-mono text-[10px] opacity-80">EN</span>
              <span>English</span>
              {language === 'en' && <Check className="h-3.5 w-3.5 stroke-[3]" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setLanguage('ta');
                toast.success('மொழி தமிழுக்கு மாற்றப்பட்டது');
              }}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                language === 'ta'
                  ? 'bg-[var(--primary)] text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="font-mono text-[10px] opacity-80">த</span>
              <span>தமிழ்</span>
              {language === 'ta' && <Check className="h-3.5 w-3.5 stroke-[3]" />}
            </button>
          </div>
        </div>
      </section>

      {/* 2. Clean Segmented Navigation Tabs */}
      <nav className="flex rounded-xl bg-slate-200/70 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-white text-[var(--primary)] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <User className="h-4 w-4" />
          <span>Profile Details</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'security'
              ? 'bg-white text-[var(--primary)] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Lock className="h-4 w-4" />
          <span>Password &amp; Security</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('workspace')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'workspace'
              ? 'bg-white text-[var(--primary)] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Shield className="h-4 w-4" />
          <span>Farm Workspace</span>
        </button>
      </nav>

      {/* 3. Tab Contents: Focused & Uncluttered */}

      {/* TAB 1: PROFILE DETAILS */}
      {activeTab === 'profile' && (
        <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between border-b border-[var(--border-color)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Personal Information</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Update your name, contact phone, and login email.
              </p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[var(--primary)]">
              <User className="h-4 w-4" />
            </span>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Full Name / Username <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Selvamani"
                required
                className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Account Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. user@gmail.com"
                  required
                  className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
                />
              </div>
            </div>

            {isEmailChanged && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <label className="mb-1 block text-xs font-bold text-amber-900">
                  Current Password Verification <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  value={emailPasswordConfirm}
                  onChange={(e) => setEmailPasswordConfirm(e.target.value)}
                  placeholder="Enter current password to verify email change"
                  required
                  className="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-amber-500"
                />
                <p className="mt-1 text-[11px] text-amber-700">
                  Required by Firebase authentication to protect your login account.
                </p>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB 2: PASSWORD & SECURITY */}
      {activeTab === 'security' && (
        <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between border-b border-[var(--border-color)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Change Password</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Keep your farm credentials secure with a strong password.
              </p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <KeyRound className="h-4 w-4" />
            </span>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Current Password (Optional if recently signed in)
              </label>
              <div className="relative">
                <input
                  type={showCurrentPw ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 pr-10 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw(!showCurrentPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  tabIndex={-1}
                >
                  {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                New Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showNewPw ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 pr-10 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw(!showNewPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  tabIndex={-1}
                >
                  {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Confirm New Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                  className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 pr-10 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw(!showConfirmPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  tabIndex={-1}
                >
                  {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingPassword || !newPassword}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <Lock className="h-4 w-4" />
                {savingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
            </div>
          </form>

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>End-to-end encrypted with Google Firebase Authentication.</span>
          </div>
        </section>
      )}

      {/* TAB 3: FARM WORKSPACE & SYSTEM */}
      {activeTab === 'workspace' && (
        <div className="space-y-4">
          <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Workspace &amp; System</h3>
                <p className="text-xs text-[var(--text-muted)]">Centralized cloud farm data.</p>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Database className="h-4 w-4" />
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-[var(--text-muted)]">Farm Name</span>
                <span className="font-bold text-[var(--text-primary)]">Murugan FarmMate</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-[var(--text-muted)]">Farm Workspace ID</span>
                <span className="font-mono font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                  {user?.farmId || 'murugan-farm-main'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-[var(--text-muted)]">Member Access</span>
                <span className="font-semibold text-emerald-700">Active Authorized Staff</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-[var(--text-muted)]">Cloud Engine</span>
                <span className="font-semibold text-slate-700">Google Firebase Cloud</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[var(--text-muted)]">App Version</span>
                <span className="font-medium text-slate-500">v1.0.0 (Production)</span>
              </div>
            </div>
          </section>

          {/* App Language Selector Section */}
          <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  {language === 'ta' ? 'பயன்பாட்டு மொழி (Language)' : 'App Language'}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {language === 'ta'
                    ? 'முழு பயன்பாட்டுக்குமான மொழியை மாற்றவும்'
                    : 'Select your preferred language for the whole farm system.'}
                </p>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[var(--primary)]">
                <Globe className="h-4 w-4" />
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setLanguage('en');
                  toast.success('Language changed to English');
                }}
                className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  language === 'en'
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]/40 ring-1 ring-[var(--primary)] shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 font-bold text-xs text-emerald-800 border border-emerald-200">
                    EN
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)]">English</div>
                    <div className="text-[10px] text-[var(--text-muted)]">Primary farm language</div>
                  </div>
                </div>
                {language === 'en' && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--primary)] text-white">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLanguage('ta');
                  toast.success('மொழி தமிழுக்கு மாற்றப்பட்டது');
                }}
                className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  language === 'ta'
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]/40 ring-1 ring-[var(--primary)] shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 font-bold text-xs text-amber-800 border border-amber-200">
                    த
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)]">தமிழ் (Tamil)</div>
                    <div className="text-[10px] text-[var(--text-muted)]">தமிழ்நாடு கால்நடை பண்ணை</div>
                  </div>
                </div>
                {language === 'ta' && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--primary)] text-white">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </button>
            </div>
          </section>

          {/* Color Theme Selector Section */}
          <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Color Theme</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Personalize the farm accent and header color scheme.
                </p>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[var(--primary)]">
                <Palette className="h-4 w-4" />
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Object.values(THEME_PRESETS).map((t) => {
                const isSelected = selectedTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleThemeSelect(t.id)}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-3.5 text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50 shadow-xs ring-2 ring-[var(--primary)]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span
                      className="h-8 w-8 rounded-full shadow-sm ring-2 ring-white"
                      style={{ backgroundColor: t.primary }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                        {t.name}
                      </div>
                      {isSelected && (
                        <div className="mt-0.5 text-[10px] font-semibold text-[var(--primary)]">
                          Active
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Clean Sign Out Section */}
          <section className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-rose-950">Sign Out of FarmMate</h4>
                <p className="text-xs text-rose-800/80 mt-0.5">
                  Log out of this device. You will need your password to log back in.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 active:scale-[0.99] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Confirmation Dialog for Logout */}
      <ConfirmDialog
        open={showLogoutConfirm}
        title="Sign Out of Murugan FarmMate?"
        message="Are you sure you want to sign out of your account? You will need to enter your email and password to access the farm workspace again."
        confirmLabel="Yes, Sign Out"
        cancelLabel="Stay Signed In"
        icon={LogOut}
        onConfirm={async () => {
          setShowLogoutConfirm(false);
          await logout();
          navigate('/login');
        }}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </div>
  );
}
