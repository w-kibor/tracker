'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Users, Calendar, Link2, ExternalLink, Trash2, X, AlertCircle } from 'lucide-react';
import { db, HackathonItem } from '@/utils/db';

export default function HackathonTracker() {
  const [hackathons, setHackathons] = useState<HackathonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newHack, setNewHack] = useState<Omit<HackathonItem, 'id'>>({
    title: '',
    team_status: '',
    deadline: new Date().toISOString().split('T')[0],
    url: '',
    month: 'Active/Upcoming This Month',
  });

  useEffect(() => {
    loadHackathons();
  }, []);

  const loadHackathons = async () => {
    try {
      const data = await db.getHackathons();
      setHackathons(data);
    } catch (error) {
      console.error('Failed to load hackathons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHack.title.trim()) return;

    try {
      const added = await db.addHackathon(newHack);
      setHackathons([added, ...hackathons]);
      setNewHack({
        title: '',
        team_status: '',
        deadline: new Date().toISOString().split('T')[0],
        url: '',
        month: 'Active/Upcoming This Month',
      });
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to add hackathon:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this hackathon entry?')) {
      const success = await db.deleteHackathon(id);
      if (success) {
        setHackathons(hackathons.filter(h => h.id !== id));
      }
    }
  };

  // Group hackathons by Month
  const groupedHackathons = hackathons.reduce((groups, hack) => {
    const key = hack.month;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(hack);
    return groups;
  }, {} as Record<string, HackathonItem[]>);

  // Sorting helper: prioritize "Active/Upcoming This Month" first
  const sortedGroupKeys = Object.keys(groupedHackathons).sort((a, b) => {
    if (a === 'Active/Upcoming This Month') return -1;
    if (b === 'Active/Upcoming This Month') return 1;
    return a.localeCompare(b);
  });

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-serif font-medium text-neutral-900">Developer Hackathons</h2>
          <p className="text-sm text-neutral-500 font-light">
            Plan your project submittals, register teams, and monitor deadlines for upcoming challenges.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 rounded-xl text-sm font-semibold text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm hover:shadow transition-all duration-300 flex items-center justify-center space-x-2 self-start sm:self-center"
        >
          <Plus size={16} />
          <span>Add Hackathon</span>
        </button>
      </div>

      {loading ? (
        <div className="w-full h-64 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div>
        </div>
      ) : hackathons.length === 0 ? (
        <div className="h-64 border border-dashed border-brand-linen/60 rounded-xl flex flex-col items-center justify-center text-center p-6 bg-brand-beige/5">
          <AlertCircle size={32} className="text-neutral-300 mb-2 animate-pulse" />
          <h3 className="text-base font-serif font-semibold text-neutral-700">No registered hackathons</h3>
          <p className="text-xs text-neutral-400 font-light max-w-sm mt-1">
            Add upcoming developer challenge events to coordinate team status and submit projects on time.
          </p>
        </div>
      ) : (
        /* Timeline Groupings */
        <div className="space-y-10">
          {sortedGroupKeys.map((groupName) => (
            <div key={groupName} className="space-y-4">
              {/* Group Title */}
              <div className="flex items-center space-x-3.5 pb-2 border-b border-brand-linen/40">
                <div className="w-2.5 h-2.5 rounded-full bg-brand-terracotta" />
                <h3 className="text-lg font-serif font-semibold text-neutral-900">{groupName}</h3>
                <span className="text-xs text-neutral-400 font-mono font-medium">({groupedHackathons[groupName].length} events)</span>
              </div>

              {/* Hackathon Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groupedHackathons[groupName].map((hack) => (
                  <div
                    key={hack.id}
                    className="bg-white border border-brand-linen/60 rounded-xl p-5 shadow-sm hover:shadow hover:border-brand-terracotta/30 transition-all duration-300 flex flex-col justify-between space-y-4 relative group"
                  >
                    {/* Delete Trigger */}
                    <button
                      onClick={() => handleDelete(hack.id)}
                      className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete Hackathon"
                    >
                      <Trash2 size={13} />
                    </button>

                    <div className="space-y-3">
                      {/* Title */}
                      <h4 className="font-serif text-base font-bold text-neutral-900 leading-tight pr-6">
                        {hack.title}
                      </h4>

                      {/* Info lines */}
                      <div className="space-y-2.5 py-1 text-xs text-neutral-600 font-light border-y border-brand-linen/10">
                        <div className="flex items-center space-x-2">
                          <Users size={13} className="text-neutral-400" />
                          <span>Team: <strong className="font-medium text-neutral-800">{hack.team_status || 'Solo Creator'}</strong></span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar size={13} className="text-neutral-400" />
                          <span>Deadline: <strong className="font-medium text-neutral-800 font-mono text-[10px]">{hack.deadline}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* URL Link Button */}
                    {hack.url ? (
                      <a
                        href={hack.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-lg text-xs font-semibold text-brand-earth bg-brand-beige/40 hover:bg-brand-linen/40 border border-brand-linen/60 hover:border-brand-linen transition-colors flex items-center justify-center space-x-1.5 self-start"
                      >
                        <Link2 size={12} />
                        <span>Visit Site</span>
                        <ExternalLink size={10} className="opacity-60" />
                      </a>
                    ) : (
                      <span className="text-[10px] text-neutral-400 italic font-light py-2">No link provided</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Hackathon Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-fade-in">
          <div className="bg-brand-cream border border-brand-linen rounded-xl w-full max-w-md p-6 relative shadow-lg">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg border border-brand-linen text-neutral-400 hover:text-brand-terracotta transition-colors"
            >
              <X size={16} />
            </button>

            <h3 className="text-xl font-serif font-bold text-neutral-900 pb-4 border-b border-brand-linen/40 mb-5">
              Add Hackathon
            </h3>

            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">HACKATHON TITLE</label>
                <input
                  type="text"
                  required
                  value={newHack.title}
                  onChange={(e) => setNewHack({ ...newHack, title: e.target.value })}
                  placeholder="e.g. Global AI Hackathon, Supabase Challenge"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">TEAM COMPOSITION STATUS</label>
                <input
                  type="text"
                  required
                  value={newHack.team_status}
                  onChange={(e) => setNewHack({ ...newHack, team_status: e.target.value })}
                  placeholder="e.g. Solo Creator, Looking for 1 Designer, Team of 4"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">SUBMISSION DEADLINE</label>
                  <input
                    type="date"
                    required
                    value={newHack.deadline}
                    onChange={(e) => setNewHack({ ...newHack, deadline: e.target.value })}
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">MONTH RANGE GROUP</label>
                  <select
                    value={newHack.month}
                    onChange={(e) => setNewHack({ ...newHack, month: e.target.value })}
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta cursor-pointer font-light"
                  >
                    <option value="Active/Upcoming This Month">Active/Upcoming This Month</option>
                    <option value="Next Month">Next Month</option>
                    <option value="August 2026">August 2026</option>
                    <option value="September 2026">September 2026</option>
                    <option value="October 2026">October 2026</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">WEBSITE URL</label>
                <input
                  type="url"
                  value={newHack.url}
                  onChange={(e) => setNewHack({ ...newHack, url: e.target.value })}
                  placeholder="https://hackathon.dev"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta font-mono"
                />
              </div>

              <div className="pt-4 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium border border-brand-linen hover:bg-brand-beige/20 text-neutral-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm transition-colors"
                >
                  Register Hackathon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
