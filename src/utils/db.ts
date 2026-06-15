import { createSupabase } from './supabaseClient';

// --- TypeScript Interfaces ---

export interface JobApplication {
  id: string;
  company_name: string;
  role_title: string;
  date_applied: string;
  notes: string;
  status: 'applied' | 'interview_scheduled' | 'rejections_received' | 'offers_made';
  created_at?: string;
}

export interface RoadmapItem {
  id: string;
  title: string;
  category: 'course' | 'project';
  priority: 'high' | 'medium' | 'low';
  progress: number; // 0 to 100
  todo_next: string;
  created_at?: string;
}

export interface HackathonItem {
  id: string;
  title: string;
  team_status: string;
  deadline: string;
  url: string;
  month: string; // e.g. "Active/Upcoming This Month" or "Next Month"
  created_at?: string;
}

export interface TechEventItem {
  id: string;
  title: string;
  event_type: 'online' | 'in-person';
  event_date: string;
  link: string; // Used if event_type is 'online'
  venue: string; // Used if event_type is 'in-person'
  created_at?: string;
}

// --- Seed Mock Data ---

const defaultJobs: JobApplication[] = [
  {
    id: 'mock-job-1',
    company_name: 'Google',
    role_title: 'Software Engineering Intern',
    date_applied: '2026-06-01',
    notes: 'Completed technical assessment. Waiting for resume screening.',
    status: 'applied',
  },
  {
    id: 'mock-job-2',
    company_name: 'Stripe',
    role_title: 'Frontend Developer',
    date_applied: '2026-05-15',
    notes: 'Interview scheduled on June 20th with hiring manager.',
    status: 'interview_scheduled',
  },
  {
    id: 'mock-job-3',
    company_name: 'Netflix',
    role_title: 'Software Engineer',
    date_applied: '2026-05-02',
    notes: 'Position filled. Received rejection email.',
    status: 'rejections_received',
  },
  {
    id: 'mock-job-4',
    company_name: 'Vercel',
    role_title: 'Developer Advocate',
    date_applied: '2026-05-20',
    notes: 'Offer received! Base salary plus equity. Reviewing details.',
    status: 'offers_made',
  },
];

const defaultRoadmap: RoadmapItem[] = [
  {
    id: 'mock-road-1',
    title: 'Advanced Next.js 14 and React Server Components',
    category: 'course',
    priority: 'high',
    progress: 75,
    todo_next: 'Complete module 6 on server actions.',
  },
  {
    id: 'mock-road-2',
    title: 'Prioritize Productivity Workspace',
    category: 'project',
    priority: 'high',
    progress: 40,
    todo_next: 'Implement 3D canvas landing hero.',
  },
  {
    id: 'mock-road-3',
    title: 'WebGL and Creative Coding with Three.js',
    category: 'course',
    priority: 'medium',
    progress: 20,
    todo_next: 'Build interactive sand-clock layout.',
  },
  {
    id: 'mock-road-4',
    title: 'Multi-Chain Portfolio Analyzer',
    category: 'project',
    priority: 'low',
    progress: 90,
    todo_next: 'Write unit tests for indexer service.',
  },
];

const defaultHackathons: HackathonItem[] = [
  {
    id: 'mock-hack-1',
    title: 'Global AI Hackathon 2026',
    team_status: 'Looking for 1 Frontend Dev',
    deadline: '2026-06-25',
    url: 'https://example.com/ai-hack',
    month: 'Active/Upcoming This Month',
  },
  {
    id: 'mock-hack-2',
    title: 'Svelte Studio Challenge',
    team_status: 'Solo Creator',
    deadline: '2026-06-30',
    url: 'https://example.com/svelte-challenge',
    month: 'Active/Upcoming This Month',
  },
  {
    id: 'mock-hack-3',
    title: 'Supabase Launch Week Hackathon',
    team_status: 'Team of 3 (Full)',
    deadline: '2026-07-12',
    url: 'https://example.com/supabase-hack',
    month: 'Next Month',
  },
];

const defaultEvents: TechEventItem[] = [
  {
    id: 'mock-event-1',
    title: 'Next.js Conf 2026 Keynote',
    event_type: 'online',
    event_date: '2026-06-18',
    link: 'https://youtube.com/live/nextconf2026',
    venue: '',
  },
  {
    id: 'mock-event-2',
    title: 'SF Devs Meetup: Creative Coding with Three.js',
    event_type: 'in-person',
    event_date: '2026-06-22',
    link: '',
    venue: '120 Linen Space, San Francisco, CA',
  },
  {
    id: 'mock-event-3',
    title: 'Vercel Ship Summit 2026',
    event_type: 'online',
    event_date: '2026-06-28',
    link: 'https://vercel.com/ship-2026',
    venue: '',
  },
  {
    id: 'mock-event-4',
    title: 'TypeScript Chicago Monthly Meetup',
    event_type: 'in-person',
    event_date: '2026-07-05',
    link: '',
    venue: 'Hub 8, Earthy Accents Lab, Chicago, IL',
  },
];

// --- Helpers for LocalStorage Fallback ---

const getLocal = <T>(key: string, defaultValue: T[]): T[] => {
  if (typeof window === 'undefined') return defaultValue;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(data);
  } catch {
    return defaultValue;
  }
};

const setLocal = <T>(key: string, data: T[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

// --- Unified Database Access Service ---

export const db = {
  isSupabaseActive: (): boolean => {
    return createSupabase() !== null;
  },

  // --- JOB APPLICATIONS ---

  async getJobs(): Promise<JobApplication[]> {
    const supabase = createSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('job_applications')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as JobApplication[];
      console.warn('Supabase getJobs failed, using localStorage:', error);
    }
    return getLocal<JobApplication>('prioritize_jobs', defaultJobs);
  },

  async addJob(job: Omit<JobApplication, 'id'>): Promise<JobApplication> {
    const supabase = createSupabase();
    const newJob = { ...job, id: typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9) };
    if (supabase) {
      const { data, error } = await supabase
        .from('job_applications')
        .insert([job])
        .select()
        .single();
      if (!error && data) return data as JobApplication;
      console.warn('Supabase addJob failed, using localStorage:', error);
    }
    const list = getLocal<JobApplication>('prioritize_jobs', defaultJobs);
    const updated = [newJob, ...list];
    setLocal('prioritize_jobs', updated);
    return newJob;
  },

  async updateJob(id: string, updates: Partial<JobApplication>): Promise<JobApplication | null> {
    const supabase = createSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('job_applications')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return data as JobApplication;
      console.warn('Supabase updateJob failed, using localStorage:', error);
    }
    const list = getLocal<JobApplication>('prioritize_jobs', defaultJobs);
    const index = list.findIndex(item => item.id === id);
    if (index === -1) return null;
    const updatedJob = { ...list[index], ...updates };
    list[index] = updatedJob;
    setLocal('prioritize_jobs', list);
    return updatedJob;
  },

  async deleteJob(id: string): Promise<boolean> {
    const supabase = createSupabase();
    if (supabase) {
      const { error } = await supabase
        .from('job_applications')
        .delete()
        .eq('id', id);
      if (!error) return true;
      console.warn('Supabase deleteJob failed, using localStorage:', error);
    }
    const list = getLocal<JobApplication>('prioritize_jobs', defaultJobs);
    const updated = list.filter(item => item.id !== id);
    setLocal('prioritize_jobs', updated);
    return true;
  },

  // --- ROADMAP ITEMS ---

  async getRoadmap(): Promise<RoadmapItem[]> {
    const supabase = createSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('upskilling_roadmap')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as RoadmapItem[];
      console.warn('Supabase getRoadmap failed, using localStorage:', error);
    }
    return getLocal<RoadmapItem>('prioritize_roadmap', defaultRoadmap);
  },

  async addRoadmapItem(item: Omit<RoadmapItem, 'id'>): Promise<RoadmapItem> {
    const supabase = createSupabase();
    const newItem = { ...item, id: typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9) };
    if (supabase) {
      const { data, error } = await supabase
        .from('upskilling_roadmap')
        .insert([item])
        .select()
        .single();
      if (!error && data) return data as RoadmapItem;
      console.warn('Supabase addRoadmapItem failed, using localStorage:', error);
    }
    const list = getLocal<RoadmapItem>('prioritize_roadmap', defaultRoadmap);
    const updated = [newItem, ...list];
    setLocal('prioritize_roadmap', updated);
    return newItem;
  },

  async updateRoadmapItem(id: string, updates: Partial<RoadmapItem>): Promise<RoadmapItem | null> {
    const supabase = createSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('upskilling_roadmap')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return data as RoadmapItem;
      console.warn('Supabase updateRoadmapItem failed, using localStorage:', error);
    }
    const list = getLocal<RoadmapItem>('prioritize_roadmap', defaultRoadmap);
    const index = list.findIndex(item => item.id === id);
    if (index === -1) return null;
    const updatedItem = { ...list[index], ...updates };
    list[index] = updatedItem;
    setLocal('prioritize_roadmap', list);
    return updatedItem;
  },

  async deleteRoadmapItem(id: string): Promise<boolean> {
    const supabase = createSupabase();
    if (supabase) {
      const { error } = await supabase
        .from('upskilling_roadmap')
        .delete()
        .eq('id', id);
      if (!error) return true;
      console.warn('Supabase deleteRoadmapItem failed, using localStorage:', error);
    }
    const list = getLocal<RoadmapItem>('prioritize_roadmap', defaultRoadmap);
    const updated = list.filter(item => item.id !== id);
    setLocal('prioritize_roadmap', updated);
    return true;
  },

  // --- HACKATHONS ---

  async getHackathons(): Promise<HackathonItem[]> {
    const supabase = createSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('hackathons')
        .select('*')
        .order('deadline', { ascending: true });
      if (!error && data) return data as HackathonItem[];
      console.warn('Supabase getHackathons failed, using localStorage:', error);
    }
    return getLocal<HackathonItem>('prioritize_hackathons', defaultHackathons);
  },

  async addHackathon(hack: Omit<HackathonItem, 'id'>): Promise<HackathonItem> {
    const supabase = createSupabase();
    const newHack = { ...hack, id: typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9) };
    if (supabase) {
      const { data, error } = await supabase
        .from('hackathons')
        .insert([hack])
        .select()
        .single();
      if (!error && data) return data as HackathonItem;
      console.warn('Supabase addHackathon failed, using localStorage:', error);
    }
    const list = getLocal<HackathonItem>('prioritize_hackathons', defaultHackathons);
    const updated = [newHack, ...list];
    setLocal('prioritize_hackathons', updated);
    return newHack;
  },

  async updateHackathon(id: string, updates: Partial<HackathonItem>): Promise<HackathonItem | null> {
    const supabase = createSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('hackathons')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return data as HackathonItem;
      console.warn('Supabase updateHackathon failed, using localStorage:', error);
    }
    const list = getLocal<HackathonItem>('prioritize_hackathons', defaultHackathons);
    const index = list.findIndex(item => item.id === id);
    if (index === -1) return null;
    const updatedHack = { ...list[index], ...updates };
    list[index] = updatedHack;
    setLocal('prioritize_hackathons', list);
    return updatedHack;
  },

  async deleteHackathon(id: string): Promise<boolean> {
    const supabase = createSupabase();
    if (supabase) {
      const { error } = await supabase
        .from('hackathons')
        .delete()
        .eq('id', id);
      if (!error) return true;
      console.warn('Supabase deleteHackathon failed, using localStorage:', error);
    }
    const list = getLocal<HackathonItem>('prioritize_hackathons', defaultHackathons);
    const updated = list.filter(item => item.id !== id);
    setLocal('prioritize_hackathons', updated);
    return true;
  },

  // --- TECH EVENTS ---

  async getEvents(): Promise<TechEventItem[]> {
    const supabase = createSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('tech_events')
        .select('*')
        .order('event_date', { ascending: true });
      if (!error && data) return data as TechEventItem[];
      console.warn('Supabase getEvents failed, using localStorage:', error);
    }
    return getLocal<TechEventItem>('prioritize_events', defaultEvents);
  },

  async addEvent(event: Omit<TechEventItem, 'id'>): Promise<TechEventItem> {
    const supabase = createSupabase();
    const newEvent = { ...event, id: typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9) };
    if (supabase) {
      const { data, error } = await supabase
        .from('tech_events')
        .insert([event])
        .select()
        .single();
      if (!error && data) return data as TechEventItem;
      console.warn('Supabase addEvent failed, using localStorage:', error);
    }
    const list = getLocal<TechEventItem>('prioritize_events', defaultEvents);
    const updated = [newEvent, ...list];
    setLocal('prioritize_events', updated);
    return newEvent;
  },

  async updateEvent(id: string, updates: Partial<TechEventItem>): Promise<TechEventItem | null> {
    const supabase = createSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('tech_events')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return data as TechEventItem;
      console.warn('Supabase updateEvent failed, using localStorage:', error);
    }
    const list = getLocal<TechEventItem>('prioritize_events', defaultEvents);
    const index = list.findIndex(item => item.id === id);
    if (index === -1) return null;
    const updatedEvent = { ...list[index], ...updates };
    list[index] = updatedEvent;
    setLocal('prioritize_events', list);
    return updatedEvent;
  },

  async deleteEvent(id: string): Promise<boolean> {
    const supabase = createSupabase();
    if (supabase) {
      const { error } = await supabase
        .from('tech_events')
        .delete()
        .eq('id', id);
      if (!error) return true;
      console.warn('Supabase deleteEvent failed, using localStorage:', error);
    }
    const list = getLocal<TechEventItem>('prioritize_events', defaultEvents);
    const updated = list.filter(item => item.id !== id);
    setLocal('prioritize_events', updated);
    return true;
  },
};
