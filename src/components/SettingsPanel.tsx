'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save, RotateCcw, User, Eye, Bell, Check, Compass, Info } from 'lucide-react';

interface AppSettings {
  name: string;
  mantra: string;
  theme: 'linen' | 'moss' | 'slate';
  dailyReminder: boolean;
  reminderTime: string;
  hackathonAlert: boolean;
  jobFollowUpAlert: boolean;
}

const defaultSettings: AppSettings = {
  name: 'Linen Builder',
  mantra: 'Focus on what matters',
  theme: 'linen',
  dailyReminder: true,
  reminderTime: '18:00',
  hackathonAlert: true,
  jobFollowUpAlert: true,
};

export default function SettingsPanel() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('prioritize_settings');
    if (stored) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      } catch (e) {
        console.error('Failed to parse settings:', e);
      }
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('prioritize_settings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);

    // Trigger sidebar sync
    window.dispatchEvent(new Event('prioritize_settings_updated'));
  };

  const handleReset = () => {
    if (confirm('Revert all settings and reminders to workspace defaults?')) {
      setSettings(defaultSettings);
      localStorage.setItem('prioritize_settings', JSON.stringify(defaultSettings));
      window.dispatchEvent(new Event('prioritize_settings_updated'));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      {/* Title */}
      <div className="space-y-2">
        <h2 className="text-3xl font-serif font-medium text-neutral-900">Workspace Settings</h2>
        <p className="text-sm text-neutral-500 font-light">
          Customize your workspace appearance, set daily reminders, and configure notification alerts for your tasks and deadlines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form Settings */}
        <form onSubmit={handleSave} className="lg:col-span-8 space-y-6">
          
          {/* Profile preferences */}
          <div className="bg-white border border-brand-linen/60 rounded-xl p-6 shadow-sm space-y-5">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-brand-linen/30">
              <User size={18} className="text-brand-terracotta" />
              <h3 className="text-base font-serif font-semibold text-neutral-900">Profile Preferences</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-600">DISPLAY NAME</label>
                <input
                  type="text"
                  required
                  value={settings.name}
                  onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  placeholder="e.g. Linen Builder"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-brand-cream/10 focus:outline-none focus:border-brand-terracotta focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-600">DAILY MANTRA / QUOTE</label>
                <input
                  type="text"
                  value={settings.mantra}
                  onChange={(e) => setSettings({ ...settings, mantra: e.target.value })}
                  placeholder="e.g. Focus on what matters"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-brand-cream/10 focus:outline-none focus:border-brand-terracotta focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          {/* Theme customizer */}
          <div className="bg-white border border-brand-linen/60 rounded-xl p-6 shadow-sm space-y-5">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-brand-linen/30">
              <Eye size={18} className="text-brand-terracotta" />
              <h3 className="text-base font-serif font-semibold text-neutral-900">Appearance & Theme</h3>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-semibold text-neutral-600">ACCENT PALETTE COLOR</label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'linen', label: 'Warm Linen', desc: 'Terracotta & Beige', preview: 'bg-brand-terracotta' },
                  { id: 'moss', label: 'Earthy Moss', desc: 'Earthy Green & Sand', preview: 'bg-emerald-700' },
                  { id: 'slate', label: 'Nordic Slate', desc: 'Muted Blue & Linen', preview: 'bg-slate-600' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSettings({ ...settings, theme: t.id as AppSettings['theme'] })}
                    className={`p-4 rounded-xl border text-left flex flex-col space-y-2 transition-all ${
                      settings.theme === t.id
                        ? 'border-brand-terracotta bg-brand-beige/20 shadow-sm ring-1 ring-brand-terracotta/20'
                        : 'border-brand-linen/60 hover:bg-brand-cream/20'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-semibold text-neutral-800">{t.label}</span>
                      <div className={`w-3.5 h-3.5 rounded-full ${t.preview} shadow-sm`} />
                    </div>
                    <span className="text-[10px] text-neutral-400 font-light font-sans">{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reminders Preferences */}
          <div className="bg-white border border-brand-linen/60 rounded-xl p-6 shadow-sm space-y-5">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-brand-linen/30">
              <Bell size={18} className="text-brand-terracotta" />
              <h3 className="text-base font-serif font-semibold text-neutral-900">Reminders & Notification Flags</h3>
            </div>

            <div className="space-y-4">
              
              {/* Daily Reminder toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg border border-brand-linen/30 hover:bg-brand-cream/10 transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-neutral-800 block">Daily Upskilling Check-in Prompt</span>
                  <span className="text-[10px] text-neutral-400 font-light">Remind me to update Course progress and built project milestones.</span>
                </div>
                <div className="flex items-center space-x-3">
                  {settings.dailyReminder && (
                    <input
                      type="time"
                      value={settings.reminderTime}
                      onChange={(e) => setSettings({ ...settings, reminderTime: e.target.value })}
                      className="text-xs border border-brand-linen rounded px-2 py-1 font-mono focus:outline-none focus:border-brand-terracotta bg-white"
                    />
                  )}
                  <input
                    type="checkbox"
                    checked={settings.dailyReminder}
                    onChange={(e) => setSettings({ ...settings, dailyReminder: e.target.checked })}
                    className="w-4 h-4 rounded text-brand-terracotta border-brand-linen focus:ring-brand-terracotta cursor-pointer accent-brand-terracotta"
                  />
                </div>
              </div>

              {/* Hackathon toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg border border-brand-linen/30 hover:bg-brand-cream/10 transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-neutral-800 block">Hackathon submission deadlines</span>
                  <span className="text-[10px] text-neutral-400 font-light">Alert project team members 48 hours before deadlines close.</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.hackathonAlert}
                  onChange={(e) => setSettings({ ...settings, hackathonAlert: e.target.checked })}
                  className="w-4 h-4 rounded text-brand-terracotta border-brand-linen focus:ring-brand-terracotta cursor-pointer accent-brand-terracotta"
                />
              </div>

              {/* Job Follow-up toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg border border-brand-linen/30 hover:bg-brand-cream/10 transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-neutral-800 block">Job Application follow-ups</span>
                  <span className="text-[10px] text-neutral-400 font-light">Flag applications showing no correspondence updates for over 7 days.</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.jobFollowUpAlert}
                  onChange={(e) => setSettings({ ...settings, jobFollowUpAlert: e.target.checked })}
                  className="w-4 h-4 rounded text-brand-terracotta border-brand-linen focus:ring-brand-terracotta cursor-pointer accent-brand-terracotta"
                />
              </div>

            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-2 flex items-center space-x-3.5">
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl text-sm font-semibold text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm hover:shadow transition-all duration-300 flex items-center space-x-2"
            >
              {saved ? <Check size={16} /> : <Save size={16} />}
              <span>{saved ? 'Changes Saved' : 'Save Preferences'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-3.5 rounded-xl text-sm font-medium border border-brand-linen hover:border-brand-terracotta bg-white/40 hover:bg-brand-cream transition-all duration-300 flex items-center space-x-2 text-neutral-600"
            >
              <RotateCcw size={15} />
              <span>Restore Defaults</span>
            </button>
          </div>

        </form>

        {/* Right Column: Visual Summary Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-brand-beige/20 border border-brand-linen/50 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 text-neutral-800">
              <Compass size={16} className="text-brand-terracotta animate-spin-slow" />
              <h3 className="text-sm font-serif font-semibold">Workspace Outlook</h3>
            </div>
            
            <div className="space-y-3.5 py-1 text-xs text-neutral-600 font-light leading-relaxed">
              <p>
                Your settings are saved inside your local browser cookie storage and apply dynamically to all workspace grid panels.
              </p>
              
              <div className="p-3 bg-white/50 border border-brand-linen/40 rounded-lg space-y-2 text-[11px] font-sans">
                <span className="font-semibold text-neutral-800 block uppercase tracking-wider text-[10px]">Active Config</span>
                <div className="grid grid-cols-2 gap-y-1 text-neutral-500">
                  <span>Workspace User:</span>
                  <span className="font-medium text-neutral-700 text-right truncate">{settings.name}</span>
                  <span>Mantra:</span>
                  <span className="font-medium text-neutral-700 text-right truncate">&ldquo;{settings.mantra}&rdquo;</span>
                  <span>Alerts status:</span>
                  <span className="font-medium text-neutral-700 text-right">{settings.dailyReminder ? 'Enabled' : 'Disabled'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-brand-linen/40 bg-brand-cream/30 flex items-start space-x-2 text-neutral-500">
            <Info size={15} className="mt-0.5 flex-shrink-0 text-neutral-400" />
            <span className="text-[10px] leading-relaxed font-light">
              To trigger reminders system-wide, make sure browser settings allow notification flags and background prompt processing.
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
