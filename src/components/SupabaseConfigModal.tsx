'use client';

import React, { useState, useEffect } from 'react';
import { Database, Save, Trash2, Key, Info, Copy, Check, Terminal } from 'lucide-react';
import { getSupabaseConfig } from '@/utils/supabaseClient';

interface SupabaseConfigModalProps {
  onConfigChanged: () => void;
}

export default function SupabaseConfigModal({ onConfigChanged }: SupabaseConfigModalProps) {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [currentConfig, setCurrentConfig] = useState<{ url: string; key: string; source: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const cfg = getSupabaseConfig();
    if (cfg) {
      setCurrentConfig(cfg);
      if (cfg.source === 'local') {
        setUrl(cfg.url);
        setKey(cfg.key);
      }
    } else {
      setCurrentConfig(null);
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !key.trim()) return;

    localStorage.setItem('prioritize_supabase_url', url.trim());
    localStorage.setItem('prioritize_supabase_key', key.trim());
    
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
    
    setCurrentConfig({ url: url.trim(), key: key.trim(), source: 'local' });
    onConfigChanged();
  };

  const handleClear = () => {
    localStorage.removeItem('prioritize_supabase_url');
    localStorage.removeItem('prioritize_supabase_key');
    setUrl('');
    setKey('');
    setCurrentConfig(null);
    onConfigChanged();
  };

  const sqlCode = `-- Run this in your Supabase SQL Editor:

CREATE TABLE IF NOT EXISTS job_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT NOT NULL,
    role_title TEXT NOT NULL,
    date_applied DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    status TEXT NOT NULL CHECK (status IN ('applied', 'interview_scheduled', 'rejections_received', 'offers_made')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS upskilling_roadmap (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('course', 'project')),
    priority TEXT NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
    progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    todo_next TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hackathons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    team_status TEXT NOT NULL,
    deadline DATE NOT NULL,
    url TEXT,
    month TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tech_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    event_type TEXT NOT NULL CHECK (event_type IN ('online', 'in-person')),
    event_date DATE NOT NULL,
    link TEXT,
    venue TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      {/* Title */}
      <div className="space-y-2">
        <h2 className="text-3xl font-serif font-medium text-neutral-900">Database Connection</h2>
        <p className="text-sm text-neutral-500 font-light">
          Configure how the app reads and writes data. You can connect to your own Supabase instance directly from the browser, or fall back to local storage sync.
        </p>
      </div>

      {/* Connection Mode Info Banner */}
      <div className={`p-4 rounded-xl border flex items-start space-x-3.5 ${
        currentConfig
          ? 'bg-emerald-50/40 border-emerald-100/80 text-emerald-800'
          : 'bg-amber-50/40 border-amber-100/80 text-amber-800'
      }`}>
        <Info size={18} className="mt-0.5 flex-shrink-0" />
        <div className="space-y-1">
          <p className="text-sm font-semibold">
            {currentConfig 
              ? `Running in Supabase database mode (${currentConfig.source === 'env' ? '.env.local config' : 'Browser storage config'})`
              : 'Running in Local Storage Mode'}
          </p>
          <p className="text-xs font-light opacity-90 leading-relaxed">
            {currentConfig
              ? 'Your data is securely saved in your live Supabase cloud database instance. Modifications will sync across tabs instantly.'
              : 'Your data is currently stored locally in your browser cache. Changes are persistent on this device, but you can sync to Supabase anytime using the form below.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Container */}
        <div className="lg:col-span-7 bg-white/70 border border-brand-linen/60 rounded-xl p-6 shadow-sm flex flex-col space-y-6">
          <div className="flex items-center space-x-2 pb-4 border-b border-brand-linen/40">
            <Key size={18} className="text-brand-terracotta" />
            <h3 className="text-lg font-serif font-semibold text-neutral-900">Credentials Setup</h3>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="sb-url" className="text-xs font-medium text-neutral-600">SUPABASE URL</label>
              <input
                id="sb-url"
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://your-project.supabase.co"
                className="w-full text-sm px-4 py-3 rounded-xl border border-brand-linen bg-brand-cream/30 focus:outline-none focus:border-brand-terracotta focus:bg-white transition-all font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sb-key" className="text-xs font-medium text-neutral-600">SUPABASE ANON KEY</label>
              <input
                id="sb-key"
                type="password"
                required
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full text-sm px-4 py-3 rounded-xl border border-brand-linen bg-brand-cream/30 focus:outline-none focus:border-brand-terracotta focus:bg-white transition-all font-mono"
              />
            </div>

            {saveSuccess && (
              <div className="text-xs text-emerald-600 font-medium animate-fade-in">
                Credentials saved successfully! Reconnecting...
              </div>
            )}

            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 px-5 py-3 rounded-xl text-sm font-medium text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm hover:shadow transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <Save size={16} />
                <span>Apply & Connect</span>
              </button>

              {currentConfig && currentConfig.source === 'local' && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-5 py-3 rounded-xl text-sm font-medium border border-red-200 text-red-600 bg-red-50/20 hover:bg-red-50 hover:border-red-300 transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <Trash2 size={16} />
                  <span>Use Local Mode</span>
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Database setup instructions (SQL copier) */}
        <div className="lg:col-span-5 bg-brand-beige/20 border border-brand-linen/40 rounded-xl p-6 shadow-sm flex flex-col space-y-4">
          <div className="flex items-center space-x-2 text-neutral-800">
            <Terminal size={18} className="text-neutral-500" />
            <h3 className="text-base font-serif font-semibold">Table Schema Setup</h3>
          </div>
          <p className="text-xs text-neutral-500 font-light leading-relaxed">
            Ensure you run the following table setup SQL script in your Supabase SQL Editor tool before writing data to sync correctly.
          </p>

          <div className="relative flex-1 min-h-[220px] rounded-lg border border-brand-linen/60 bg-[#292623] p-4 text-[10px] text-brand-cream font-mono overflow-y-auto">
            <button
              onClick={copyToClipboard}
              className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-brand-cream/80 hover:text-brand-cream transition-all"
              title="Copy to Clipboard"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            </button>
            <pre className="whitespace-pre">{sqlCode}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
