'use client';

import React from 'react';
import { LayoutGrid, Target, Compass, Calendar, Users, Settings, Database, Menu, X, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export type ActiveTab = 'overview' | 'jobs' | 'roadmap' | 'hackathons' | 'events' | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isSupabaseActive: boolean;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  isSupabaseActive,
  isOpen,
  setIsOpen,
}: SidebarProps) {
  const menuItems = [
    { id: 'overview', name: 'Workspace Grid', icon: LayoutGrid },
    { id: 'jobs', name: 'Job Tracker', icon: Target },
    { id: 'roadmap', name: 'Upskilling Roadmap', icon: Compass },
    { id: 'hackathons', name: 'Monthly Hackathons', icon: Calendar },
    { id: 'events', name: 'Tech Events', icon: Users },
    { id: 'settings', name: 'Database Settings', icon: Settings },
  ] as const;

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-5 left-4 z-40 p-2 rounded-xl bg-white border border-brand-linen shadow-sm text-neutral-700 hover:text-brand-terracotta transition-colors"
        aria-label="Toggle Sidebar"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 z-30 bg-black/10 backdrop-blur-sm"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 lg:w-72 bg-brand-cream border-r border-brand-linen/80 flex flex-col p-6 transition-transform duration-300 transform lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo Section */}
        <div className="flex items-center justify-between pb-8 border-b border-brand-linen/40 mt-12 lg:mt-0">
          <Link href="/" className="flex items-center space-x-2.5 group">
            <ArrowLeft size={16} className="text-neutral-400 group-hover:text-brand-terracotta group-hover:-translate-x-0.5 transition-all" />
            <div className="w-8 h-8 rounded-lg bg-brand-terracotta flex items-center justify-center text-brand-cream font-bold text-sm">
              P
            </div>
            <span className="font-serif text-xl font-bold tracking-tight text-brand-earth">Prioritize</span>
          </Link>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-8 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false); // Close on mobile navigation
                }}
                className={`w-full flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-brand-terracotta text-brand-cream shadow-sm'
                    : 'text-neutral-600 hover:bg-brand-beige/50 hover:text-brand-terracotta'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-brand-cream' : 'text-neutral-400 group-hover:text-brand-terracotta'} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Database Connection Status at bottom */}
        <div className="pt-4 border-t border-brand-linen/40">
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all duration-300 ${
              isSupabaseActive
                ? 'bg-emerald-50/50 border-emerald-200/80 hover:bg-emerald-50'
                : 'bg-amber-50/50 border-amber-200/80 hover:bg-amber-50'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Database size={16} className={isSupabaseActive ? 'text-emerald-600' : 'text-amber-600'} />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-neutral-800">Connection Mode</span>
                <span className="text-[10px] text-neutral-500 font-light font-mono">
                  {isSupabaseActive ? 'Supabase active' : 'Local Storage mode'}
                </span>
              </div>
            </div>
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isSupabaseActive ? 'bg-emerald-400' : 'bg-amber-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                isSupabaseActive ? 'bg-emerald-500' : 'bg-amber-500'
              }`}></span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
