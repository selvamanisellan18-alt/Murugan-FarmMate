import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Save,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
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
        let width = img.width;
        let height = img.height;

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
  const { user, updateUserProfile, changePassword, updateUserEmail } = useAuth();
  const toast = useToast();

  const fileInputRef = useRef(null);

  // Profile fields state
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [photoPreview, setPhotoPreview] = useState(user?.photoURL || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Email update state
  const [email, setEmail] = useState(user?.email || '');
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Handle image upload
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

  // Remove photo
  async function handleRemovePhoto() {
    try {
      setPhotoPreview('');
      await updateUserProfile({ photoURL: '' });
      toast.success('Profile picture removed.');
    } catch (err) {
      toast.error(err?.message || 'Failed to remove photo.');
    }
  }

  // Save profile info (Name & Phone)
  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Full name cannot be empty.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateUserProfile({
        name: name.trim(),
        phone: phone.trim(),
        photoURL: photoPreview,
      });
      toast.success('Profile details saved successfully!');
    } catch (err) {
      toast.error(err?.message || 'Failed to save profile details.');
    } finally {
      setSavingProfile(false);
    }
  }

  // Update Email
  async function handleUpdateEmail(e) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    if (cleanEmail === user?.email?.toLowerCase()) {
      toast.info('Email address is already current.');
      return;
    }
    setSavingEmail(true);
    try {
      await updateUserEmail({
        newEmail: cleanEmail,
        currentPassword: emailCurrentPassword,
      });
      toast.success('Email address updated successfully!');
      setEmailCurrentPassword('');
    } catch (err) {
      toast.error(err?.message || 'Failed to update email address.');
    } finally {
      setSavingEmail(false);
    }
  }

  // Change Password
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
      toast.success('Password changed successfully!');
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

  return (
    <div className="space-y-4 pb-14">
      {/* 1. Profile Picture & Hero Card */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
        <div className="flex flex-col items-center sm:flex-row sm:items-center sm:gap-6">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center rounded-full overflow-hidden bg-[var(--primary)]/10 ring-4 ring-[var(--primary)]/20 shadow-md">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt={name || 'User'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-3xl font-extrabold text-[var(--primary)]">
                  {initial}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-md transition hover:brightness-110 active:scale-95"
              title="Upload new photo"
              aria-label="Upload new photo"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div className="mt-4 text-center sm:mt-0 sm:text-left flex-1 min-w-0">
            <h2 className="text-lg font-bold text-[var(--text-primary)] truncate">
              {name || user?.name || 'Farm Member'}
            </h2>
            <p className="text-xs text-[var(--text-muted)] truncate">{user?.email}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-slate-100 active:scale-98"
              >
                <Camera className="h-3.5 w-3.5 text-[var(--primary)]" />
                Upload Photo
              </button>
              {photoPreview && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 active:scale-98"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Personal Information (Full Name & Phone) */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-color)] pb-3">
          <User className="h-5 w-5 text-[var(--primary)]" />
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Profile Information</h3>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Full Name / Username <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Selvamani"
                required
                className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Phone Number (Optional)
            </label>
            <div className="relative">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
              />
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving Changes...' : 'Save Profile Details'}
            </button>
          </div>
        </form>
      </section>

      {/* 3. Account Email */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-color)] pb-3">
          <Mail className="h-5 w-5 text-[var(--primary)]" />
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Email Address</h3>
        </div>

        <form onSubmit={handleUpdateEmail} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Account Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. user@gmail.com"
              required
              className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
            />
          </div>

          {email.trim().toLowerCase() !== user?.email?.toLowerCase() && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Confirm with Current Password
              </label>
              <input
                type="password"
                value={emailCurrentPassword}
                onChange={(e) => setEmailCurrentPassword(e.target.value)}
                placeholder="Enter current password to verify"
                required
                className="w-full rounded-xl border border-[var(--border-color)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
              />
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Required for security verification when changing your email.
              </p>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={savingEmail || email.trim().toLowerCase() === user?.email?.toLowerCase()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] transition hover:bg-slate-100 active:scale-[0.99] disabled:opacity-50"
            >
              <Mail className="h-4 w-4 text-[var(--primary)]" />
              {savingEmail ? 'Updating Email...' : 'Update Email Address'}
            </button>
          </div>
        </form>
      </section>

      {/* 4. Security & Password Change */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-color)] pb-3">
          <KeyRound className="h-5 w-5 text-[var(--primary)]" />
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Change Password</h3>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Current Password (Optional if newly logged in)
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                tabIndex={-1}
              >
                {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={savingPassword || !newPassword}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {savingPassword ? 'Updating Password...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      {/* 5. Farm Workspace Details & Security Status */}
      <section className="flex items-start gap-3.5 rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
        <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            Farm Workspace &amp; Security
          </h4>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Workspace: <strong className="text-[var(--text-primary)]">Murugan FarmMate</strong> (ID: {user?.farmId || 'murugan-farm-main'})
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Member Status:{' '}
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
              <Check className="h-3.5 w-3.5" />
              Active Registered Member
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
