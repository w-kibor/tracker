'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Calendar, FileText, ChevronRight, Edit2, Trash2, X, PlusCircle } from 'lucide-react';
import { db, JobApplication } from '@/utils/db';

const STATUS_COLUMNS = [
  { id: 'applied', label: 'Applied', color: 'bg-neutral-100 text-neutral-800 border-neutral-200' },
  { id: 'interview_scheduled', label: 'Interview Scheduled', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  { id: 'rejections_received', label: 'Rejections Received', color: 'bg-red-50/50 text-red-800 border-red-200/60' },
  { id: 'offers_made', label: 'Offers Made', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
] as const;

export default function JobTracker() {
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentJob, setCurrentJob] = useState<Partial<JobApplication> | null>(null);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      const data = await db.getJobs();
      setJobs(data);
    } catch (error) {
      console.error('Failed to load jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setCurrentJob({
      company_name: '',
      role_title: '',
      date_applied: new Date().toISOString().split('T')[0],
      notes: '',
      status: 'applied',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (job: JobApplication) => {
    setCurrentJob(job);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this application?')) {
      const success = await db.deleteJob(id);
      if (success) {
        setJobs(jobs.filter(j => j.id !== id));
      }
    }
  };

  const handleStatusChange = async (id: string, newStatus: JobApplication['status']) => {
    const updated = await db.updateJob(id, { status: newStatus });
    if (updated) {
      setJobs(jobs.map(j => (j.id === id ? updated : j)));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentJob?.company_name || !currentJob?.role_title || !currentJob?.status || !currentJob?.date_applied) return;

    if (currentJob.id) {
      // Edit
      const updated = await db.updateJob(currentJob.id, currentJob);
      if (updated) {
        setJobs(jobs.map(j => (j.id === currentJob.id ? updated : j)));
      }
    } else {
      // Add
      const added = await db.addJob(currentJob as Omit<JobApplication, 'id'>);
      setJobs([added, ...jobs]);
    }
    setIsModalOpen(false);
    setCurrentJob(null);
  };

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-serif font-medium text-neutral-900">Job & Internship Tracker</h2>
          <p className="text-sm text-neutral-500 font-light">
            Monitor submission status, correspondence milestones, and interviews in one Kanban-styled workflow.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="px-5 py-3 rounded-xl text-sm font-semibold text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm hover:shadow transition-all duration-300 flex items-center justify-center space-x-2 self-start sm:self-center"
        >
          <Plus size={16} />
          <span>Add Application</span>
        </button>
      </div>

      {loading ? (
        <div className="w-full h-64 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div>
        </div>
      ) : (
        /* Kanban Columns Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STATUS_COLUMNS.map((col) => {
            const colJobs = jobs.filter(j => j.status === col.id);
            return (
              <div key={col.id} className="flex flex-col min-h-[500px] bg-brand-beige/20 border border-brand-linen/40 rounded-xl p-4 space-y-4">
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-brand-linen/30">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${col.color}`}>
                      {col.label}
                    </span>
                  </div>
                  <span className="text-xs text-neutral-400 font-medium font-mono">{colJobs.length}</span>
                </div>

                {/* Job Cards */}
                <div className="flex-1 space-y-3.5 overflow-y-auto">
                  {colJobs.length === 0 ? (
                    <div className="h-32 border border-dashed border-brand-linen/60 rounded-xl flex flex-col items-center justify-center text-center p-4">
                      <p className="text-xs text-neutral-400 font-light">No applications</p>
                    </div>
                  ) : (
                    colJobs.map((job) => (
                      <div
                        key={job.id}
                        className="bg-white border border-brand-linen/60 rounded-xl p-4 shadow-sm hover:shadow hover:border-brand-terracotta/40 transition-all duration-300 space-y-3 flex flex-col relative group"
                      >
                        {/* Company & Role */}
                        <div className="pr-12">
                          <h4 className="font-serif text-base font-bold text-neutral-900 leading-tight">
                            {job.company_name}
                          </h4>
                          <p className="text-xs text-neutral-500 font-light mt-0.5">{job.role_title}</p>
                        </div>

                        {/* Hover Edit/Delete triggers */}
                        <div className="absolute top-4 right-4 flex items-center space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleOpenEditModal(job)}
                            className="p-1 rounded bg-brand-cream border border-brand-linen text-neutral-500 hover:text-brand-terracotta hover:border-brand-terracotta transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => handleDelete(job.id)}
                            className="p-1 rounded bg-red-50 border border-red-100 text-red-500 hover:text-red-700 hover:border-red-200 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>

                        {/* Date applied & snippet */}
                        <div className="space-y-1.5 py-1 text-xs text-neutral-600 font-light border-y border-brand-linen/20">
                          <div className="flex items-center space-x-1.5 text-neutral-400">
                            <Calendar size={12} />
                            <span className="font-mono text-[10px]">{job.date_applied}</span>
                          </div>
                          {job.notes && (
                            <div className="flex items-start space-x-1.5 leading-relaxed">
                              <FileText size={12} className="text-neutral-300 mt-0.5 flex-shrink-0" />
                              <p className="line-clamp-2 italic text-[11px] text-neutral-500">{job.notes}</p>
                            </div>
                          )}
                        </div>

                        {/* Dropdown status switcher */}
                        <div className="pt-1 flex items-center justify-between">
                          <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">Move status</span>
                          <select
                            value={job.status}
                            onChange={(e) => handleStatusChange(job.id, e.target.value as JobApplication['status'])}
                            className="text-[11px] font-medium text-brand-earth bg-brand-beige/50 border border-brand-linen/60 rounded-md py-1 px-1.5 focus:outline-none focus:border-brand-terracotta cursor-pointer transition-colors"
                          >
                            {STATUS_COLUMNS.map((colOpt) => (
                              <option key={colOpt.id} value={colOpt.id}>
                                {colOpt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && currentJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-fade-in">
          <div className="bg-brand-cream border border-brand-linen rounded-xl w-full max-w-md p-6 relative shadow-lg">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg border border-brand-linen text-neutral-400 hover:text-brand-terracotta transition-colors"
            >
              <X size={16} />
            </button>

            <h3 className="text-xl font-serif font-bold text-neutral-900 pb-4 border-b border-brand-linen/40 mb-5">
              {currentJob.id ? 'Edit Application' : 'Add New Application'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">COMPANY / ORGANIZATION</label>
                <input
                  type="text"
                  required
                  value={currentJob.company_name || ''}
                  onChange={(e) => setCurrentJob({ ...currentJob, company_name: e.target.value })}
                  placeholder="e.g. Google, Stripe"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">ROLE TITLE</label>
                <input
                  type="text"
                  required
                  value={currentJob.role_title || ''}
                  onChange={(e) => setCurrentJob({ ...currentJob, role_title: e.target.value })}
                  placeholder="e.g. Frontend Engineer, Product Intern"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">DATE APPLIED</label>
                  <input
                    type="date"
                    required
                    value={currentJob.date_applied || ''}
                    onChange={(e) => setCurrentJob({ ...currentJob, date_applied: e.target.value })}
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">CURRENT STATUS</label>
                  <select
                    value={currentJob.status || 'applied'}
                    onChange={(e) => setCurrentJob({ ...currentJob, status: e.target.value as JobApplication['status'] })}
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta cursor-pointer"
                  >
                    {STATUS_COLUMNS.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">CORRESPONDENCE NOTES</label>
                <textarea
                  value={currentJob.notes || ''}
                  onChange={(e) => setCurrentJob({ ...currentJob, notes: e.target.value })}
                  placeholder="Add notes about resume updates, technical assessment stages, or interview invitations..."
                  rows={4}
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta leading-relaxed"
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
                  {currentJob.id ? 'Save Changes' : 'Create Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
