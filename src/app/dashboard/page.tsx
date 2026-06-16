'use client';

import React, { useState, useEffect } from 'react';
import { Target, Compass, Calendar, Users, ArrowRight, LayoutGrid, CheckCircle2, AlertCircle, Database, Plus, Settings } from 'lucide-react';
import Sidebar, { ActiveTab } from '@/components/Sidebar';
import JobTracker from '@/components/JobTracker';
import RoadmapTracker from '@/components/RoadmapTracker';
import HackathonTracker from '@/components/HackathonTracker';
import EventTracker from '@/components/EventTracker';
import SettingsPanel from '@/components/SettingsPanel';
import { db, JobApplication, RoadmapItem, HackathonItem, TechEventItem } from '@/utils/db';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [renderKey, setRenderKey] = useState(0);

  // States for condensed overview previews
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>([]);
  const [hackathons, setHackathons] = useState<HackathonItem[]>([]);
  const [events, setEvents] = useState<TechEventItem[]>([]);
  const [loadingPreviews, setLoadingPreviews] = useState(true);

  useEffect(() => {
    const handleSync = () => {
      setRenderKey(prev => prev + 1);
      try {
        const stored = localStorage.getItem('prioritize_settings');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.theme) {
            document.documentElement.setAttribute('data-theme', parsed.theme);
          }
        }
      } catch (e) {
        console.error('Failed to sync theme:', e);
      }
    };
    handleSync();
    window.addEventListener('prioritize_settings_updated', handleSync);
    return () => window.removeEventListener('prioritize_settings_updated', handleSync);
  }, []);

  useEffect(() => {
    const loadPreviews = async () => {
      setLoadingPreviews(true);
      try {
        const [jobsData, roadmapData, hackathonsData, eventsData] = await Promise.all([
          db.getJobs(),
          db.getRoadmap(),
          db.getHackathons(),
          db.getEvents()
        ]);
        setJobs(jobsData);
        setRoadmap(roadmapData);
        setHackathons(hackathonsData);
        setEvents(eventsData);
      } catch (err) {
        console.error('Failed to load dashboard previews:', err);
      } finally {
        setLoadingPreviews(false);
      }
    };
    loadPreviews();
  }, [renderKey, activeTab]);

  // Status mapping count helpers
  const appliedCount = jobs.filter(j => j.status === 'applied').length;
  const interviewCount = jobs.filter(j => j.status === 'interview_scheduled').length;
  const rejectionCount = jobs.filter(j => j.status === 'rejections_received').length;
  const offerCount = jobs.filter(j => j.status === 'offers_made').length;

  return (
    <div key={renderKey} className="min-h-screen flex bg-brand-cream text-neutral-800">
      
      {/* Sidebar navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen pl-0 lg:pl-72 flex flex-col">
        
        {/* Top bar */}
        <header className="h-20 border-b border-brand-linen/40 flex items-center justify-between px-6 sm:px-10 mt-16 lg:mt-0">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-serif font-bold text-neutral-900 tracking-tight">
              {activeTab === 'overview' && 'Overview Workspace'}
              {activeTab === 'jobs' && 'Job Applications Board'}
              {activeTab === 'roadmap' && 'Roadmap & Build Metrics'}
              {activeTab === 'hackathons' && 'Hackathons Registry'}
              {activeTab === 'events' && 'Meetups Scheduler'}
              {activeTab === 'settings' && 'Workspace Settings & Reminders'}
            </h1>
          </div>

          {/* Top Info Tag */}
          <div className="hidden sm:flex items-center space-x-2 text-xs text-neutral-500 font-light font-mono px-3 py-1.5 rounded-lg border border-brand-linen/60 bg-white/40">
            <span>Date: {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </header>

        {/* Viewport content */}
        <div className="flex-1 p-6 sm:p-10 max-w-7xl w-full mx-auto">
          
          {/* OVERVIEW GRID VIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in">
              {/* Welcome Banner */}
              <div className="relative overflow-hidden bg-brand-beige/20 border border-brand-linen/60 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-6 shadow-sm">
                <div className="space-y-1 z-10">
                  <h2 className="text-2xl sm:text-3xl font-serif font-medium text-neutral-900">
                    Welcome back to <span className="text-brand-terracotta italic font-normal">Prioritize</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-500 font-light max-w-xl">
                    An intentional, distraction-free cockpit to coordinate your software engineering upskilling tracks and career placement milestones.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('settings')}
                  className="z-10 px-4 py-2.5 rounded-xl text-xs font-semibold border border-brand-linen bg-white hover:bg-brand-cream text-neutral-700 hover:text-brand-terracotta transition-all flex items-center space-x-1.5 self-start sm:self-center shadow-sm"
                >
                  <Settings size={13} />
                  <span>Configure Settings</span>
                </button>
              </div>

              {/* Condensed 2x2 Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* 1. Job application tracker preview */}
                <div className="bg-white border border-brand-linen/60 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-5">
                  <div className="flex justify-between items-center pb-3 border-b border-brand-linen/30">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 rounded-lg bg-brand-terracotta/10 text-brand-terracotta">
                        <Target size={16} />
                      </div>
                      <h3 className="font-serif font-semibold text-neutral-900 text-sm sm:text-base">Internship & Job Tracker</h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('jobs')}
                      className="text-xs text-brand-terracotta hover:text-brand-terracotta-dark font-medium flex items-center space-x-1 group"
                    >
                      <span>Manage</span>
                      <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>

                  {loadingPreviews ? (
                    <div className="h-24 flex items-center justify-center"><div className="w-5 h-5 border-2 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div></div>
                  ) : (
                    <div className="space-y-4">
                      {/* Status quick counts */}
                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div className="bg-neutral-50 border border-neutral-100 rounded-lg p-2">
                          <span className="block text-xs text-neutral-400 font-light font-mono leading-none">Applied</span>
                          <span className="text-base font-bold text-neutral-800 font-mono mt-1 block">{appliedCount}</span>
                        </div>
                        <div className="bg-amber-50/50 border border-amber-100/50 rounded-lg p-2">
                          <span className="block text-xs text-amber-500 font-light font-mono leading-none">Interviews</span>
                          <span className="text-base font-bold text-amber-800 font-mono mt-1 block">{interviewCount}</span>
                        </div>
                        <div className="bg-red-50/20 border border-red-100/30 rounded-lg p-2">
                          <span className="block text-xs text-red-400 font-light font-mono leading-none">Rejections</span>
                          <span className="text-base font-bold text-red-800 font-mono mt-1 block">{rejectionCount}</span>
                        </div>
                        <div className="bg-emerald-50/55 border border-emerald-100/55 rounded-lg p-2">
                          <span className="block text-xs text-emerald-500 font-light font-mono leading-none">Offers</span>
                          <span className="text-base font-bold text-emerald-800 font-mono mt-1 block">{offerCount}</span>
                        </div>
                      </div>

                      {/* Condensed list */}
                      <div className="space-y-2">
                        {jobs.slice(0, 2).map(job => (
                          <div key={job.id} className="text-xs bg-brand-cream/30 border border-brand-linen/30 rounded-lg p-2.5 flex items-center justify-between">
                            <div>
                              <span className="font-semibold text-neutral-900 block">{job.company_name}</span>
                              <span className="text-[10px] text-neutral-500 font-light">{job.role_title}</span>
                            </div>
                            <span className="text-[10px] font-medium font-mono uppercase bg-white border border-brand-linen/40 px-2 py-0.5 rounded-full text-brand-earth">
                              {job.status.replace('_', ' ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Upskilling roadmap preview */}
                <div className="bg-white border border-brand-linen/60 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-5">
                  <div className="flex justify-between items-center pb-3 border-b border-brand-linen/30">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 rounded-lg bg-brand-terracotta/10 text-brand-terracotta">
                        <Compass size={16} />
                      </div>
                      <h3 className="font-serif font-semibold text-neutral-900 text-sm sm:text-base">Courses & Projects</h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('roadmap')}
                      className="text-xs text-brand-terracotta hover:text-brand-terracotta-dark font-medium flex items-center space-x-1 group"
                    >
                      <span>Manage</span>
                      <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>

                  {loadingPreviews ? (
                    <div className="h-24 flex items-center justify-center"><div className="w-5 h-5 border-2 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div></div>
                  ) : (
                    <div className="space-y-3.5 flex-1">
                      {roadmap.length === 0 ? (
                        <p className="text-xs text-neutral-400 font-light italic text-center py-6">No items listed</p>
                      ) : (
                        roadmap.slice(0, 2).map(item => (
                          <div key={item.id} className="space-y-1.5 text-xs bg-brand-cream/30 border border-brand-linen/30 rounded-lg p-3">
                            <div className="flex justify-between items-start">
                              <span className="font-semibold text-neutral-900 truncate pr-4">{item.title}</span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded border font-semibold uppercase ${
                                item.priority === 'high' ? 'bg-orange-50 text-brand-terracotta border-brand-terracotta/20' : 'text-neutral-500 border-brand-linen/40'
                              }`}>{item.priority}</span>
                            </div>
                            
                            {/* Simple Progress bar */}
                            <div className="flex items-center justify-between text-[10px] text-neutral-400">
                              <div className="flex-1 bg-brand-beige rounded-full h-1 mr-3 overflow-hidden">
                                <div className="bg-brand-terracotta h-full rounded-full" style={{ width: `${item.progress}%` }} />
                              </div>
                              <span className="font-mono font-semibold text-neutral-600">{item.progress}%</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* 3. Monthly hackathons preview */}
                <div className="bg-white border border-brand-linen/60 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-5">
                  <div className="flex justify-between items-center pb-3 border-b border-brand-linen/30">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 rounded-lg bg-brand-terracotta/10 text-brand-terracotta">
                        <Calendar size={16} />
                      </div>
                      <h3 className="font-serif font-semibold text-neutral-900 text-sm sm:text-base">Monthly Hackathons</h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('hackathons')}
                      className="text-xs text-brand-terracotta hover:text-brand-terracotta-dark font-medium flex items-center space-x-1 group"
                    >
                      <span>Manage</span>
                      <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>

                  {loadingPreviews ? (
                    <div className="h-24 flex items-center justify-center"><div className="w-5 h-5 border-2 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div></div>
                  ) : (
                    <div className="space-y-2.5 flex-1">
                      {hackathons.length === 0 ? (
                        <p className="text-xs text-neutral-400 font-light italic text-center py-6">No challenge entries logged</p>
                      ) : (
                        hackathons.slice(0, 2).map(hack => (
                          <div key={hack.id} className="text-xs bg-brand-cream/30 border border-brand-linen/30 rounded-lg p-3 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="font-semibold text-neutral-900 block truncate max-w-[180px]">{hack.title}</span>
                              <span className="text-[10px] text-neutral-400 font-mono">Deadline: {hack.deadline}</span>
                            </div>
                            <span className="text-[10px] font-semibold text-neutral-600 bg-brand-beige border border-brand-linen/40 px-2 py-0.5 rounded">
                              {hack.month.replace('Active/Upcoming ', '')}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* 4. Tech events timeline preview */}
                <div className="bg-white border border-brand-linen/60 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-5">
                  <div className="flex justify-between items-center pb-3 border-b border-brand-linen/30">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 rounded-lg bg-brand-terracotta/10 text-brand-terracotta">
                        <Users size={16} />
                      </div>
                      <h3 className="font-serif font-semibold text-neutral-900 text-sm sm:text-base">Upcoming Tech Events</h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('events')}
                      className="text-xs text-brand-terracotta hover:text-brand-terracotta-dark font-medium flex items-center space-x-1 group"
                    >
                      <span>Manage</span>
                      <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>

                  {loadingPreviews ? (
                    <div className="h-24 flex items-center justify-center"><div className="w-5 h-5 border-2 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div></div>
                  ) : (
                    <div className="space-y-2.5 flex-1">
                      {events.length === 0 ? (
                        <p className="text-xs text-neutral-400 font-light italic text-center py-6">No scheduled meetups</p>
                      ) : (
                        events.slice(0, 2).map(evt => (
                          <div key={evt.id} className="text-xs bg-brand-cream/30 border border-brand-linen/30 rounded-lg p-3 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="font-semibold text-neutral-900 block truncate max-w-[180px]">{evt.title}</span>
                              <span className="text-[10px] text-neutral-400 font-mono">Date: {evt.event_date}</span>
                            </div>
                            <span className={`text-[9px] font-semibold px-2 py-0.5 rounded border uppercase ${
                              evt.event_type === 'online' ? 'bg-orange-50 text-brand-terracotta border-brand-terracotta/20' : 'bg-amber-50 text-brand-earth border-brand-earth/20'
                            }`}>
                              {evt.event_type}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* DETAILED VIEW ROUTERS */}
          {activeTab === 'jobs' && <JobTracker />}
          {activeTab === 'roadmap' && <RoadmapTracker />}
          {activeTab === 'hackathons' && <HackathonTracker />}
          {activeTab === 'events' && <EventTracker />}
          {activeTab === 'settings' && <SettingsPanel />}

        </div>
      </main>
    </div>
  );
}
