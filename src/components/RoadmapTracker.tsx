'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Compass, BookOpen, Cpu, AlertCircle, Trash2, Check, Sparkles, X } from 'lucide-react';
import { db, RoadmapItem } from '@/utils/db';

const PRIORITY_STYLES = {
  high: 'bg-brand-terracotta/10 text-brand-terracotta border-brand-terracotta/40',
  medium: 'bg-brand-earth/10 text-brand-earth border-brand-earth/30',
  low: 'bg-brand-linen/40 text-neutral-600 border-brand-linen/60',
} as const;

export default function RoadmapTracker() {
  const [items, setItems] = useState<RoadmapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState<Omit<RoadmapItem, 'id'>>({
    title: '',
    category: 'course',
    priority: 'medium',
    progress: 0,
    todo_next: '',
  });

  useEffect(() => {
    loadRoadmap();
  }, []);

  const loadRoadmap = async () => {
    try {
      const data = await db.getRoadmap();
      setItems(data);
    } catch (error) {
      console.error('Failed to load roadmap:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;

    try {
      const added = await db.addRoadmapItem(newItem);
      setItems([added, ...items]);
      setNewItem({
        title: '',
        category: 'course',
        priority: 'medium',
        progress: 0,
        todo_next: '',
      });
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to add item:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this item?')) {
      const success = await db.deleteRoadmapItem(id);
      if (success) {
        setItems(items.filter(item => item.id !== id));
      }
    }
  };

  const handleSliderChange = async (id: string, val: number) => {
    // Optimistic UI update
    setItems(items.map(item => (item.id === id ? { ...item, progress: val } : item)));
    await db.updateRoadmapItem(id, { progress: val });
  };

  const handleTodoChange = async (id: string, text: string) => {
    // Update local state first to keep input interactive, then save (debounced or save on blur)
    setItems(items.map(item => (item.id === id ? { ...item, todo_next: text } : item)));
  };

  const saveTodoBlur = async (id: string, text: string) => {
    await db.updateRoadmapItem(id, { todo_next: text });
  };

  const courses = items.filter(item => item.category === 'course');
  const projects = items.filter(item => item.category === 'project');

  const renderCard = (item: RoadmapItem) => {
    return (
      <div
        key={item.id}
        className="bg-white border border-brand-linen/60 rounded-xl p-5 shadow-sm hover:shadow hover:border-brand-terracotta/30 transition-all duration-300 space-y-4 relative group"
      >
        {/* Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 pr-8">
            <h4 className="font-serif text-base font-semibold text-neutral-900 leading-tight">
              {item.title}
            </h4>
            <span className={`inline-block px-2.5 py-0.5 text-[10px] font-semibold tracking-wider rounded-md border uppercase ${PRIORITY_STYLES[item.priority]}`}>
              {item.priority} Priority
            </span>
          </div>
          <button
            onClick={() => handleDelete(item.id)}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
            title="Delete Item"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {/* Progress Metric with Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold text-neutral-600">
            <span>Progress Metric</span>
            <span className="font-mono text-brand-terracotta">{item.progress}%</span>
          </div>
          <div className="flex items-center space-x-3">
            <input
              type="range"
              min="0"
              max="100"
              value={item.progress}
              onChange={(e) => handleSliderChange(item.id, parseInt(e.target.value))}
              className="flex-1 h-1.5 bg-brand-beige rounded-lg appearance-none cursor-pointer accent-brand-terracotta focus:outline-none"
            />
          </div>
        </div>

        {/* Todo Next Field */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">To-Do Next Action</label>
          <input
            type="text"
            value={item.todo_next}
            onChange={(e) => handleTodoChange(item.id, e.target.value)}
            onBlur={(e) => saveTodoBlur(item.id, e.target.value)}
            placeholder="Log next task or code step to maintain momentum..."
            className="w-full text-xs px-3 py-2 rounded-lg border border-brand-linen/60 bg-brand-cream/30 hover:bg-brand-cream/60 focus:bg-white focus:outline-none focus:border-brand-terracotta text-neutral-700 transition-all font-light"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-serif font-medium text-neutral-900">Upskilling & Project Roadmap</h2>
          <p className="text-sm text-neutral-500 font-light">
            Maintain momentum on learning paths and software engineering build states.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 rounded-xl text-sm font-semibold text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm hover:shadow transition-all duration-300 flex items-center justify-center space-x-2 self-start sm:self-center"
        >
          <Plus size={16} />
          <span>Add Roadmap Item</span>
        </button>
      </div>

      {loading ? (
        <div className="w-full h-64 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div>
        </div>
      ) : (
        /* Double Panel Layout */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Courses Segment */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-brand-linen/40">
              <BookOpen size={18} className="text-brand-terracotta" />
              <h3 className="text-lg font-serif font-semibold text-neutral-900">Courses in Progress</h3>
            </div>

            <div className="space-y-4">
              {courses.length === 0 ? (
                <div className="h-48 border border-dashed border-brand-linen/60 rounded-xl flex flex-col items-center justify-center text-center p-6 bg-brand-beige/5">
                  <AlertCircle size={24} className="text-neutral-300 mb-2" />
                  <p className="text-sm text-neutral-400 font-light">No courses in progress. Add one to track learning!</p>
                </div>
              ) : (
                courses.map(renderCard)
              )}
            </div>
          </div>

          {/* Software Projects Segment */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-brand-linen/40">
              <Cpu size={18} className="text-brand-earth" />
              <h3 className="text-lg font-serif font-semibold text-neutral-900">Software Projects Built</h3>
            </div>

            <div className="space-y-4">
              {projects.length === 0 ? (
                <div className="h-48 border border-dashed border-brand-linen/60 rounded-xl flex flex-col items-center justify-center text-center p-6 bg-brand-beige/5">
                  <Sparkles size={24} className="text-neutral-300 mb-2" />
                  <p className="text-sm text-neutral-400 font-light">No active software projects. Log a project to start tracking built architecture!</p>
                </div>
              ) : (
                projects.map(renderCard)
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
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
              Add Roadmap Item
            </h3>

            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">TITLE / NAME</label>
                <input
                  type="text"
                  required
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  placeholder="e.g. Complete Rust Book, Build SaaS Dashboard"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">CATEGORY</label>
                  <select
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value as RoadmapItem['category'] })}
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta cursor-pointer"
                  >
                    <option value="course">Course in Progress</option>
                    <option value="project">Software Project Built</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">PRIORITY</label>
                  <select
                    value={newItem.priority}
                    onChange={(e) => setNewItem({ ...newItem, priority: e.target.value as RoadmapItem['priority'] })}
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta cursor-pointer"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">STARTING PROGRESS (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newItem.progress}
                  onChange={(e) => setNewItem({ ...newItem, progress: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })}
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">FIRST ACTION (TO-DO NEXT)</label>
                <input
                  type="text"
                  value={newItem.todo_next}
                  onChange={(e) => setNewItem({ ...newItem, todo_next: e.target.value })}
                  placeholder="e.g. Set up Git repository, Watch Lecture 1"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta"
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
                  Create Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
