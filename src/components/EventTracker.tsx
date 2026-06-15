'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Video, MapPin, ExternalLink, Trash2, X, AlertCircle } from 'lucide-react';
import { db, TechEventItem } from '@/utils/db';

export default function EventTracker() {
  const [events, setEvents] = useState<TechEventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState<Omit<TechEventItem, 'id'>>({
    title: '',
    event_type: 'online',
    event_date: new Date().toISOString().split('T')[0],
    link: '',
    venue: '',
  });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const data = await db.getEvents();
      setEvents(data);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title.trim()) return;

    try {
      const added = await db.addEvent(newEvent);
      setEvents([added, ...events].sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime()));
      setNewEvent({
        title: '',
        event_type: 'online',
        event_date: new Date().toISOString().split('T')[0],
        link: '',
        venue: '',
      });
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to add event:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this event from your scheduler?')) {
      const success = await db.deleteEvent(id);
      if (success) {
        setEvents(events.filter(e => e.id !== id));
      }
    }
  };

  // Sort events by date
  const sortedEvents = [...events].sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-serif font-medium text-neutral-900">Tech Events & Meetups</h2>
          <p className="text-sm text-neutral-500 font-light">
            Keep track of online webinars, local technology gatherings, and global developer conferences.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 rounded-xl text-sm font-semibold text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm hover:shadow transition-all duration-300 flex items-center justify-center space-x-2 self-start sm:self-center"
        >
          <Plus size={16} />
          <span>Schedule Event</span>
        </button>
      </div>

      {loading ? (
        <div className="w-full h-64 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div>
        </div>
      ) : sortedEvents.length === 0 ? (
        <div className="h-64 border border-dashed border-brand-linen/60 rounded-xl flex flex-col items-center justify-center text-center p-6 bg-brand-beige/5">
          <AlertCircle size={32} className="text-neutral-300 mb-2 animate-pulse" />
          <h3 className="text-base font-serif font-semibold text-neutral-700">No scheduled events</h3>
          <p className="text-xs text-neutral-400 font-light max-w-sm mt-1">
            Add online webstreams or in-person developer gatherings to fill your workspace timeline.
          </p>
        </div>
      ) : (
        /* Vertical Connecting Timeline Layout */
        <div className="relative pl-6 sm:pl-10 space-y-8 max-w-3xl">
          {/* Timeline center line */}
          <div className="absolute left-[33px] sm:left-[49px] top-3 bottom-3 w-0.5 bg-brand-linen/60 pointer-events-none" />

          {sortedEvents.map((evt, idx) => {
            const isOnline = evt.event_type === 'online';
            return (
              <div key={evt.id} className="relative flex items-start space-x-6 sm:space-x-8 animate-fade-in group">
                
                {/* Timeline node icon */}
                <div className={`z-10 w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-2 bg-brand-cream shadow-sm flex-shrink-0 transition-colors duration-300 ${
                  isOnline 
                    ? 'border-brand-terracotta text-brand-terracotta group-hover:bg-brand-terracotta/5' 
                    : 'border-brand-earth text-brand-earth group-hover:bg-brand-earth/5'
                }`}>
                  {isOnline ? <Video size={16} className="sm:w-5 sm:h-5" /> : <MapPin size={16} className="sm:w-5 sm:h-5" />}
                </div>

                {/* Event Card Info */}
                <div className="flex-1 bg-white border border-brand-linen/60 rounded-xl p-5 shadow-sm hover:shadow hover:border-brand-terracotta/30 transition-all duration-300 space-y-4">
                  {/* Title & Delete button */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] text-neutral-400 font-mono font-medium">{evt.event_date}</span>
                        <span className={`px-2 py-0.5 text-[9px] font-semibold rounded uppercase border ${
                          isOnline 
                            ? 'bg-orange-50 text-brand-terracotta border-brand-terracotta/20' 
                            : 'bg-amber-50 text-brand-earth border-brand-earth/20'
                        }`}>
                          {evt.event_type}
                        </span>
                      </div>
                      <h4 className="font-serif text-base sm:text-lg font-bold text-neutral-900 leading-tight">
                        {evt.title}
                      </h4>
                    </div>
                    
                    <button
                      onClick={() => handleDelete(evt.id)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete Event"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Conditional rendering block */}
                  <div className="pt-2 border-t border-brand-linen/10">
                    {isOnline ? (
                      /* Online Stream anchor link */
                      evt.link ? (
                        <a
                          href={evt.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm hover:shadow transition-colors"
                        >
                          <Video size={13} />
                          <span>Join Stream</span>
                          <ExternalLink size={10} className="opacity-80" />
                        </a>
                      ) : (
                        <span className="text-xs text-neutral-400 italic font-light">Join details pending (no stream URL)</span>
                      )
                    ) : (
                      /* In-Person location display */
                      evt.venue ? (
                        <div className="flex items-start space-x-2 text-xs text-neutral-600 leading-relaxed font-light bg-brand-beige/20 p-3 rounded-lg border border-brand-linen/30">
                          <MapPin size={14} className="text-brand-earth mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-semibold text-neutral-800 block mb-0.5">Venue Address</span>
                            <span>{evt.venue}</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400 italic font-light">Location pending (no venue details)</span>
                      )
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add Event Modal */}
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
              Schedule Event
            </h3>

            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">EVENT TITLE</label>
                <input
                  type="text"
                  required
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="e.g. Next.js Conf, Local Dev Meetup"
                  className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">EVENT DATE</label>
                  <input
                    type="date"
                    required
                    value={newEvent.event_date}
                    onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">EVENT TYPE</label>
                  <select
                    value={newEvent.event_type}
                    onChange={(e) => setNewEvent({ ...newEvent, event_type: e.target.value as TechEventItem['event_type'] })}
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta cursor-pointer"
                  >
                    <option value="online">Online Webstream</option>
                    <option value="in-person">In-Person Gathering</option>
                  </select>
                </div>
              </div>

              {/* Conditional Inputs in form */}
              {newEvent.event_type === 'online' ? (
                <div className="space-y-1 animate-fade-in">
                  <label className="text-xs font-semibold text-neutral-600">STREAM ACCESS LINK</label>
                  <input
                    type="url"
                    value={newEvent.link}
                    onChange={(e) => setNewEvent({ ...newEvent, link: e.target.value })}
                    placeholder="https://youtube.com/live/..."
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta font-mono"
                  />
                </div>
              ) : (
                <div className="space-y-1 animate-fade-in">
                  <label className="text-xs font-semibold text-neutral-600">VENUE LOCATION DETAILS</label>
                  <input
                    type="text"
                    value={newEvent.venue}
                    onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                    placeholder="e.g. 120 Linen Street, San Francisco, CA"
                    className="w-full text-sm px-4 py-2.5 rounded-lg border border-brand-linen bg-white focus:outline-none focus:border-brand-terracotta"
                  />
                </div>
              )}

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
                  Schedule Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
