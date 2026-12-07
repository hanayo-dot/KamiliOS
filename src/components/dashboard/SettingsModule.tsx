'use client';

import React, { useState, useEffect } from 'react';
import { useTenant } from '@/context/TenantContext';
import { getRolePermissions, ROLE_LABELS } from '@/utils/rbac';
import { compressFieldPhoto } from '@/utils/geoAndMedia';
import {
  CampaignAccentColor,
  CampaignPreferences,
  ThemeMode,
} from '@/types/campaign';
import {
  Settings,
  Sun,
  Moon,
  Monitor,
  Palette,
  User,
  Camera,
  CheckCircle2,
  Bell,
  ShieldCheck,
  Sliders,
  RotateCcw,
  Save,
  Sparkles,
  Lock,
  Upload,
  Layout,
  Type,
  Clock,
  DollarSign,
} from 'lucide-react';

const ACCENT_OPTIONS: {
  id: CampaignAccentColor;
  label: string;
  swatch: string;
  secondary: string;
  desc: string;
}[] = [
  { id: 'teal', label: 'Sovereign Teal', swatch: '#0f766e', secondary: '#047857', desc: 'Default Civic Command' },
  { id: 'navy', label: 'Royal Navy', swatch: '#1d4ed8', secondary: '#2563eb', desc: 'Executive Statesman' },
  { id: 'emerald', label: 'Kenyan Emerald', swatch: '#047857', secondary: '#059669', desc: 'Grassroots Growth' },
  { id: 'amber', label: 'Heritage Gold', swatch: '#b45309', secondary: '#d97706', desc: 'Warm Leadership' },
  { id: 'crimson', label: 'Crimson Banner', swatch: '#be123c', secondary: '#e11d48', desc: 'Bold Campaign' },
  { id: 'purple', label: 'Regal Purple', swatch: '#6d28d9', secondary: '#7c3aed', desc: 'Modern Coalition' },
];

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
];

export default function SettingsModule() {
  const {
    currentTenant,
    currentUser,
    preferences,
    resolvedTheme,
    updatePreferences,
    updateAlertPreferences,
    resetPreferences,
    updateCandidateProfile,
    updateCurrentUserAvatar,
  } = useTenant();

  const permissions = getRolePermissions(currentUser?.role);
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];
  const canEditCampaignIdentity = permissions.canManageSettings;

  const [section, setSection] = useState<'appearance' | 'profile' | 'workflow' | 'security'>('appearance');
  const [notice, setNotice] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Profile form state
  const [candidateName, setCandidateName] = useState(currentTenant.candidateName);
  const [campaignName, setCampaignName] = useState(currentTenant.name);
  const [position, setPosition] = useState(currentTenant.position);
  const [region, setRegion] = useState(currentTenant.region);
  const [partyAffiliation, setPartyAffiliation] = useState(currentTenant.partyAffiliation);
  const [slogan, setSlogan] = useState(currentTenant.slogan || 'Delivering Results for Every Ward');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  // Keep form synchronized when switching roles or campaigns
  useEffect(() => {
    setCandidateName(currentTenant.candidateName);
    setCampaignName(currentTenant.name);
    setPosition(currentTenant.position);
    setRegion(currentTenant.region);
    setPartyAffiliation(currentTenant.partyAffiliation);
    setSlogan(currentTenant.slogan || 'Delivering Results for Every Ward');
    setEmail(currentUser?.email || '');
    setPhone(currentUser?.phone || '');
  }, [currentTenant, currentUser]);

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const handleAvatarFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    try {
      const compressed = await compressFieldPhoto(file, 420, 0.84);
      if (canEditCampaignIdentity && currentUser?.role === 'candidate') {
        updateCandidateProfile({ avatarUrl: compressed.dataUrl });
      } else {
        updateCurrentUserAvatar(compressed.dataUrl);
      }
      showToast(`Profile picture updated (${compressed.compressedSizeKB} KB optimized).`);
    } catch (err) {
      console.error('Failed to process profile image', err);
      showToast('Could not process that image file. Please try a JPG or PNG.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleApplyAvatarPreset = (url: string) => {
    if (canEditCampaignIdentity && currentUser?.role === 'candidate') {
      updateCandidateProfile({ avatarUrl: url });
    } else {
      updateCurrentUserAvatar(url);
    }
    showToast('Profile picture updated!');
  };

  const handleApplyAvatarUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAvatarUrl.trim()) return;
    handleApplyAvatarPreset(customAvatarUrl.trim());
    setCustomAvatarUrl('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCandidateProfile({
      candidateName: candidateName.trim() || currentTenant.candidateName,
      campaignName: campaignName.trim() || currentTenant.name,
      position: position.trim() || currentTenant.position,
      region: region.trim() || currentTenant.region,
      partyAffiliation: partyAffiliation.trim() || currentTenant.partyAffiliation,
      slogan: slogan.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
    });
    showToast('Campaign identity & candidate profile saved across your entire portal!');
  };

  const handleResetAllPrefs = () => {
    resetPreferences();
    showToast('Display & workflow preferences restored to defaults.');
  };

  const activeAvatar =
    currentUser?.role === 'candidate'
      ? currentTenant.avatarUrl
      : currentUser?.avatarUrl || currentTenant.avatarUrl;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-teal-700" />
              Settings, Personalization &amp; Privacy
            </h2>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Tailor theme mode, brand colors, profile picture, approval thresholds, and executive briefings to your taste.
          </p>
        </div>

        <button
          onClick={handleResetAllPrefs}
          className="px-3.5 py-2 rounded-xl border border-stone-200 bg-[#f8f9f7] hover:bg-stone-100 text-stone-700 font-semibold text-xs flex items-center gap-1.5 btn-tactile"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Preferences
        </button>
      </div>

      {/* Toast Notification */}
      {notice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between animate-scale-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-[11px] font-bold text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Section Tabs */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-2 shadow-sm flex flex-wrap gap-1.5">
        {[
          { id: 'appearance', label: 'Appearance & Theme', icon: Palette },
          { id: 'profile', label: 'Profile & Photo', icon: User },
          { id: 'workflow', label: 'Workflow & Alerts', icon: Sliders },
          { id: 'security', label: 'Private Vault & Security', icon: ShieldCheck },
        ].map(tab => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSection(tab.id as typeof section)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                active
                  ? 'bg-gradient-to-r from-teal-700 to-emerald-700 text-white shadow-md'
                  : 'text-stone-600 hover:bg-[#f8f9f7] hover:text-stone-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: APPEARANCE & THEME */}
      {section === 'appearance' && (
        <div className="space-y-6 animate-fade-up">
          {/* Light / Dark / System Theme Mode */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  {resolvedTheme === 'dark' ? (
                    <Moon className="w-4 h-4 text-teal-700" />
                  ) : (
                    <Sun className="w-4 h-4 text-teal-700" />
                  )}
                  Display Theme Mode
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Switch between Daylight Civic mode and low-glare War Room Night mode for late-night strategy sessions.
                </p>
              </div>
              <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-bold">
                Active: {resolvedTheme}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  {
                    mode: 'light' as ThemeMode,
                    title: 'Light Mode',
                    subtitle: 'Crisp daylight clarity for outdoor rallies & mobile',
                    icon: Sun,
                    previewBg: 'bg-[#f5f6f3]',
                    previewCard: 'bg-white border-stone-200',
                    previewBar: 'bg-teal-700',
                  },
                  {
                    mode: 'dark' as ThemeMode,
                    title: 'Dark Mode',
                    subtitle: 'Executive War Room night theme with reduced eye strain',
                    icon: Moon,
                    previewBg: 'bg-[#0d131a]',
                    previewCard: 'bg-[#151e28] border-[#273545]',
                    previewBar: 'bg-teal-500',
                  },
                  {
                    mode: 'system' as ThemeMode,
                    title: 'Match Device',
                    subtitle: 'Automatically follows your phone or laptop OS setting',
                    icon: Monitor,
                    previewBg: 'bg-gradient-to-r from-[#f5f6f3] to-[#0d131a]',
                    previewCard: 'bg-white/80 border-stone-300',
                    previewBar: 'bg-teal-600',
                  },
                ]
              ).map(option => {
                const Icon = option.icon;
                const isSelected = preferences.themeMode === option.mode;
                return (
                  <button
                    key={option.mode}
                    onClick={() => {
                      updatePreferences({ themeMode: option.mode });
                      showToast(`Theme switched to ${option.title}.`);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all card-interactive ${
                      isSelected
                        ? 'border-teal-700 ring-2 ring-teal-600/20 bg-teal-50/40'
                        : 'border-stone-200 bg-[#f8f9f7] hover:border-teal-300'
                    }`}
                  >
                    {/* Mini Theme Preview */}
                    <div className={`h-16 rounded-xl p-2 border border-stone-300/60 mb-3 flex gap-2 ${option.previewBg}`}>
                      <div className={`w-6 rounded-md border ${option.previewCard} flex flex-col gap-1 p-1`}>
                        <div className={`h-1.5 w-full rounded ${option.previewBar}`} />
                        <div className="h-1 w-3/4 rounded bg-stone-400/50" />
                        <div className="h-1 w-3/4 rounded bg-stone-400/50" />
                      </div>
                      <div className="flex-1 flex flex-col gap-1.5">
                        <div className={`h-3 w-1/2 rounded border ${option.previewCard}`} />
                        <div className="grid grid-cols-2 gap-1.5 flex-1">
                          <div className={`rounded border ${option.previewCard}`} />
                          <div className={`rounded border ${option.previewCard}`} />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-teal-700" />
                        {option.title}
                      </span>
                      {isSelected && (
                        <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-teal-700 text-white">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 mt-1">{option.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Campaign Brand Accent Color */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Palette className="w-4 h-4 text-teal-700" />
                Campaign Brand Accent Color
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Match your command suite buttons, active navigation, and highlights to your party or campaign colors.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {ACCENT_OPTIONS.map(accent => {
                const isSelected = preferences.accentColor === accent.id;
                return (
                  <button
                    key={accent.id}
                    onClick={() => {
                      updatePreferences({ accentColor: accent.id });
                      showToast(`Campaign accent color set to ${accent.label}.`);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all btn-tactile ${
                      isSelected
                        ? 'border-stone-900 ring-2 ring-teal-600/20 bg-white shadow-sm'
                        : 'border-stone-200 bg-[#f8f9f7] hover:border-stone-400'
                    }`}
                  >
                    <div
                      className="h-8 w-full rounded-lg mb-2 shadow-inner flex items-center justify-end px-2"
                      style={{
                        background: `linear-gradient(135deg, ${accent.swatch}, ${accent.secondary})`,
                      }}
                    >
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                    </div>
                    <div className="text-xs font-bold text-stone-900 truncate">{accent.label}</div>
                    <div className="text-[10px] text-stone-500 truncate">{accent.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Layout Density, Font Size & Accessibility */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Layout className="w-4 h-4 text-teal-700" />
                Interface Density &amp; Readability
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1.5">Layout Spacing</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'comfortable', label: 'Comfortable', hint: 'Spacious executive cards' },
                        { id: 'compact', label: 'Compact', hint: 'Fit more data per screen' },
                      ] as const
                    ).map(opt => (
                      <button
                        key={opt.id}
                        onClick={() => updatePreferences({ density: opt.id })}
                        className={`p-3 rounded-xl border text-left transition ${
                          preferences.density === opt.id
                            ? 'border-teal-700 bg-teal-50/60'
                            : 'border-stone-200 bg-[#f8f9f7]'
                        }`}
                      >
                        <div className="text-xs font-bold text-stone-900">{opt.label}</div>
                        <div className="text-[10px] text-stone-500">{opt.hint}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1.5">
                    <Type className="w-3.5 h-3.5 text-teal-700" />
                    Text Size
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'standard', label: 'Standard', hint: 'Balanced default size' },
                        { id: 'large', label: 'Large Readability', hint: 'Easier scanning on mobile' },
                      ] as const
                    ).map(opt => (
                      <button
                        key={opt.id}
                        onClick={() => updatePreferences({ textScale: opt.id })}
                        className={`p-3 rounded-xl border text-left transition ${
                          preferences.textScale === opt.id
                            ? 'border-teal-700 bg-teal-50/60'
                            : 'border-stone-200 bg-[#f8f9f7]'
                        }`}
                      >
                        <div className="text-xs font-bold text-stone-900">{opt.label}</div>
                        <div className="text-[10px] text-stone-500">{opt.hint}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-700" />
                Visual Comfort &amp; Dashboard Elements
              </h3>

              <div className="space-y-3 text-xs">
                <label className="flex items-center justify-between p-3 rounded-xl bg-[#f8f9f7] border border-stone-200 cursor-pointer">
                  <div className="pr-3">
                    <div className="font-bold text-stone-900">Show Campaign Slogan Banner</div>
                    <div className="text-[11px] text-stone-500">Display your campaign tagline on the Executive Dashboard</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.showCampaignSlogan}
                    onChange={e => updatePreferences({ showCampaignSlogan: e.target.checked })}
                    className="h-4 w-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-[#f8f9f7] border border-stone-200 cursor-pointer">
                  <div className="pr-3">
                    <div className="font-bold text-stone-900">Live Minimized Tab Alerts</div>
                    <div className="text-[11px] text-stone-500">Show pending approval count in browser tab title when minimized</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.enableMinimizedTabAlerts}
                    onChange={e => updatePreferences({ enableMinimizedTabAlerts: e.target.checked })}
                    className="h-4 w-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-[#f8f9f7] border border-stone-200 cursor-pointer">
                  <div className="pr-3">
                    <div className="font-bold text-stone-900">Reduced Motion</div>
                    <div className="text-[11px] text-stone-500">Disable pulsing indicators and transitions for calm reading</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.reducedMotion}
                    onChange={e => updatePreferences({ reducedMotion: e.target.checked })}
                    className="h-4 w-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: PROFILE PICTURE & CAMPAIGN IDENTITY */}
      {section === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-up">
          {/* Profile Picture Card */}
          <div className="lg:col-span-5 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-teal-700" />
                Profile Picture
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Upload a portrait from your phone or computer. Automatically optimized and synced across the portal.
              </p>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#f8f9f7] border border-stone-200">
              <img
                src={activeAvatar}
                alt={currentUser?.name || currentTenant.candidateName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-teal-200 shadow-md shrink-0"
              />
              <div className="space-y-2 min-w-0">
                <div className="text-sm font-bold text-stone-900 truncate">
                  {currentUser?.name || currentTenant.candidateName}
                </div>
                <div className="text-[11px] text-stone-500 truncate">{roleInfo.title}</div>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 text-white font-bold text-xs cursor-pointer shadow-sm btn-tactile">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingAvatar ? 'Optimizing...' : 'Upload New Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Quick Portrait Presets */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-stone-600 block">Or choose a quick portrait:</span>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_PRESETS.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => handleApplyAvatarPreset(url)}
                    className={`rounded-xl overflow-hidden border-2 transition hover:scale-105 ${
                      activeAvatar === url ? 'border-teal-700 ring-2 ring-teal-500/30' : 'border-stone-200'
                    }`}
                    title={`Portrait Option ${idx + 1}`}
                  >
                    <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-11 object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Paste Image URL */}
            <form onSubmit={handleApplyAvatarUrl} className="space-y-1.5">
              <label className="text-[11px] font-semibold text-stone-600 block">Or paste portrait image URL:</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://..."
                  value={customAvatarUrl}
                  onChange={e => setCustomAvatarUrl(e.target.value)}
                  className="flex-1 bg-white border border-stone-200 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-teal-600"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg border border-stone-200 bg-[#f8f9f7] hover:bg-teal-50 text-xs font-bold text-stone-800 btn-tactile"
                >
                  Apply
                </button>
              </div>
            </form>
          </div>

          {/* Campaign Identity & Details Editor */}
          <div className="lg:col-span-7 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-teal-700" />
                  Candidate &amp; Campaign Branding
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Personalize how your campaign name, title, slogan, and contact details appear across dashboards and reports.
                </p>
              </div>
              {!canEditCampaignIdentity && (
                <span className="text-[10px] font-mono bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Executive Only
                </span>
              )}
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Candidate Name</label>
                  <input
                    type="text"
                    disabled={!canEditCampaignIdentity}
                    value={candidateName}
                    onChange={e => setCandidateName(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 disabled:opacity-60 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Official Campaign Title</label>
                  <input
                    type="text"
                    disabled={!canEditCampaignIdentity}
                    value={campaignName}
                    onChange={e => setCampaignName(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 disabled:opacity-60 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Elective Seat / Position</label>
                  <input
                    type="text"
                    disabled={!canEditCampaignIdentity}
                    value={position}
                    onChange={e => setPosition(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 disabled:opacity-60 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Party / Coalition Affiliation</label>
                  <input
                    type="text"
                    disabled={!canEditCampaignIdentity}
                    value={partyAffiliation}
                    onChange={e => setPartyAffiliation(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 disabled:opacity-60 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-medium mb-1">Campaign Slogan / Tagline</label>
                <input
                  type="text"
                  disabled={!canEditCampaignIdentity}
                  placeholder="e.g., Let's Make It Work — Every Ward Counts"
                  value={slogan}
                  onChange={e => setSlogan(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 disabled:opacity-60 focus:outline-none focus:border-teal-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Jurisdiction / Region</label>
                  <input
                    type="text"
                    disabled={!canEditCampaignIdentity}
                    value={region}
                    onChange={e => setRegion(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 disabled:opacity-60 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Executive Email</label>
                  <input
                    type="email"
                    disabled={!canEditCampaignIdentity}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 disabled:opacity-60 focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Direct Phone</label>
                  <input
                    type="tel"
                    disabled={!canEditCampaignIdentity}
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-mono disabled:opacity-60 focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              {canEditCampaignIdentity && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-md btn-tactile"
                  >
                    <Save className="w-4 h-4" />
                    Save Profile &amp; Branding
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* SECTION 3: WORKFLOW & EXECUTIVE ALERTS */}
      {section === 'workflow' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-up">
          {/* Operational & Financial Preferences */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-teal-700" />
                Executive Command Preferences
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Configure startup workspace, fast-track petty cash limits, and daily briefing schedules.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1.5">Default Startup Page</label>
                <select
                  value={preferences.defaultLandingTab}
                  onChange={e => {
                    updatePreferences({
                      defaultLandingTab: e.target.value as CampaignPreferences['defaultLandingTab'],
                    });
                    showToast('Default startup page updated.');
                  }}
                  className="w-full bg-white border border-stone-200 rounded-xl p-2.5 text-stone-900 focus:outline-none focus:border-teal-600"
                >
                  <option value="dashboard">Executive Dashboard (Situational Brief)</option>
                  <option value="command_centre">Election War Room &amp; Form 34A Vault</option>
                  <option value="approvals">Approvals &amp; Sign-Off Centre</option>
                  <option value="calendar">Events &amp; Campaign Calendar</option>
                  <option value="finance">Finance, Vouchers &amp; M-Pesa Floats</option>
                </select>
              </div>

              <div className="p-4 rounded-xl bg-[#f8f9f7] border border-stone-200 space-y-2">
                <label className="text-stone-800 font-bold flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-teal-700" />
                  Post-Spend Petty Cash Fast-Track Limit (KES)
                </label>
                <select
                  value={preferences.pettyCashAutoApproveLimitKES}
                  onChange={e => {
                    updatePreferences({ pettyCashAutoApproveLimitKES: Number(e.target.value) });
                    showToast('Petty cash fast-track threshold saved.');
                  }}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-mono focus:outline-none focus:border-teal-600"
                >
                  <option value={0}>KES 0 — Candidate approves every voucher manually</option>
                  <option value={5000}>Up to KES 5,000 — Auto-clear small field receipts</option>
                  <option value={10000}>Up to KES 10,000 — Auto-clear routine trail receipts</option>
                  <option value={25000}>Up to KES 25,000 — Fast-track ward mobilization spend</option>
                  <option value={50000}>Up to KES 50,000 — High-velocity campaign mode</option>
                </select>
                <p className="text-[11px] text-stone-500">
                  Post-spend receipts at or below this amount bypass your sign-off queue and log straight to the IEBC audit trail. All Pre-Approval requisitions still require your sign-off.
                </p>
              </div>

              <div>
                <label className="text-stone-700 font-semibold flex items-center gap-1.5 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-teal-700" />
                  Daily Morning Executive Briefing Time
                </label>
                <select
                  value={preferences.morningBriefingTime}
                  onChange={e => updatePreferences({ morningBriefingTime: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-xl p-2.5 text-stone-900 font-mono focus:outline-none focus:border-teal-600"
                >
                  <option value="06:00">06:00 AM EAT</option>
                  <option value="06:30">06:30 AM EAT</option>
                  <option value="07:00">07:00 AM EAT</option>
                  <option value="07:30">07:30 AM EAT</option>
                  <option value="08:00">08:00 AM EAT</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notification & Briefing Channels */}
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-teal-700" />
                Executive Alert &amp; Briefing Channels
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Choose which real-time events notify your phone or command desk immediately.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              {(
                [
                  {
                    key: 'expenseVouchers',
                    title: 'New Expense Voucher Sign-Offs',
                    desc: 'Alert immediately when staff submit a requisition above fast-track limit',
                  },
                  {
                    key: 'securityIncidents',
                    title: 'Critical Security & Rally Escalations',
                    desc: 'Instant high-priority alert for venue blocks, rival clashes, or logistics failures',
                  },
                  {
                    key: 'form34ADiscrepancies',
                    title: 'Form 34A Mathematical Discrepancies',
                    desc: 'Flag immediately if station votes exceed registered voters or agent refuses to sign',
                  },
                  {
                    key: 'smsDigest',
                    title: 'SMS Summary via Safaricom / Airtel',
                    desc: 'Works reliably even in low-data upcountry zones',
                  },
                  {
                    key: 'whatsappExecutiveBrief',
                    title: 'Encrypted Morning Executive Summary',
                    desc: 'Receive daily attendance, float balance, and schedule snapshot at briefing time',
                  },
                ] as const
              ).map(item => (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#f8f9f7] border border-stone-200 cursor-pointer hover:border-teal-300 transition"
                >
                  <div className="pr-3">
                    <div className="font-bold text-stone-900">{item.title}</div>
                    <div className="text-[11px] text-stone-500">{item.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.alerts[item.key]}
                    onChange={e => {
                      updateAlertPreferences({ [item.key]: e.target.checked });
                      showToast(`${item.title} ${e.target.checked ? 'enabled' : 'disabled'}.`);
                    }}
                    className="h-4 w-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: PRIVATE VAULT & SECURITY */}
      {section === 'security' && (
        <div className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-up">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-900">
                Campaign Vault Security &amp; Data Privacy Policy
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed max-w-2xl mt-1">
                Your command suite for <strong className="text-stone-900">{currentTenant.name}</strong> operates inside a dedicated private cloud vault protected by client-owned AES-256 encryption keys, strict role-based clearance, and instant session revocation (Defection Burn Switch).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-2 text-xs">
              <div className="font-bold text-stone-900">Dedicated Environment Details</div>
              <div className="font-mono text-teal-800 space-y-1 text-[11px]">
                <div>Workspace: {currentTenant.subdomain}</div>
                <div>Encryption Standard: AES-256-GCM (At Rest &amp; TLS 1.3 In Transit)</div>
                <div>Vault Key ID: {currentTenant.encryptionKeyId}</div>
                <div>Jurisdiction: {currentTenant.region}</div>
              </div>
            </div>

            <div className="p-4 bg-[#f8f9f7] rounded-xl border border-stone-200 space-y-3 text-xs">
              <div className="font-bold text-stone-900">Session Security Timeout</div>
              <select
                value={preferences.sessionLockMinutes}
                onChange={e => {
                  updatePreferences({ sessionLockMinutes: Number(e.target.value) });
                  showToast('Auto-lock session timeout updated.');
                }}
                className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-stone-900 font-mono text-xs focus:outline-none focus:border-teal-600"
              >
                <option value={15}>Auto-lock after 15 minutes of inactivity</option>
                <option value={30}>Auto-lock after 30 minutes of inactivity</option>
                <option value={60}>Auto-lock after 1 hour of inactivity</option>
                <option value={0}>Stay signed in on trusted executive device</option>
              </select>
              <ul className="text-[11px] text-stone-600 space-y-1">
                <li>• Kenya Data Protection Act (2019) ODPC aligned</li>
                <li>• Granular RBAC isolating financial ledgers from field tiers</li>
                <li>• Instant operative revocation via Agents &amp; Teams Burn Switch</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
