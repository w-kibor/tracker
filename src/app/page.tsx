'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, Compass, Target, Calendar, Users, Cpu } from 'lucide-react';

// Load ThreeHero dynamically to avoid SSR issues with Canvas/WebGL
const ThreeHero = dynamic(() => import('@/components/ThreeHero'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-brand-linen border-t-brand-terracotta rounded-full animate-spin"></div>
    </div>
  ),
});

export default function Home() {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-brand-cream relative overflow-hidden">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-linen/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-brand-terracotta/5 blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10 animate-fade-in">
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-xl bg-brand-terracotta flex items-center justify-center text-brand-cream font-semibold shadow-md">
            P
          </div>
          <span className="font-serif text-2xl font-bold tracking-tight text-brand-earth">Prioritize</span>
        </div>
        <div className="flex items-center space-x-6">
          <Link
            href="/dashboard"
            className="px-5 py-2.5 rounded-xl text-sm font-medium border border-brand-linen hover:border-brand-terracotta bg-white/40 hover:bg-brand-cream transition-all duration-300"
          >
            Sign In
          </Link>
          <Link
            href="/dashboard"
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-sm hover:shadow transition-all duration-300 flex items-center space-x-1"
          >
            <span>Open Workspace</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10 py-12 lg:py-0">
        {/* Left Column: Headline & Info */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-8 text-center lg:text-left animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-brand-linen bg-brand-beige/50 text-xs text-brand-earth font-medium tracking-wide">
              <Compass size={13} className="animate-spin-slow" />
              <span>A CALM SPACE FOR FOCUSED BUILDERS</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-medium text-neutral-950 leading-tight">
              Organize your <br />
              <span className="text-brand-terracotta italic font-normal">momentum</span>.
            </h1>
            <p className="text-neutral-600 max-w-md mx-auto lg:mx-0 text-base sm:text-lg font-light leading-relaxed">
              A serene, organic workspace to track job applications, outline software roadmaps, log upcoming hackathons, and plan community developer events.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold text-brand-cream bg-brand-terracotta hover:bg-brand-terracotta-dark shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 border border-brand-terracotta-dark/20"
            >
              <span>Open Workspace</span>
              <ArrowRight size={18} />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-medium border border-brand-linen hover:border-brand-terracotta bg-white/30 hover:bg-brand-cream transition-all duration-300 flex items-center justify-center"
            >
              Explore Modules
            </a>
          </div>
        </div>

        {/* Right Column: 3D interactive Canvas */}
        <div className="lg:col-span-7 h-[400px] sm:h-[500px] lg:h-[600px] w-full flex items-center justify-center relative animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[320px] h-[320px] sm:w-[450px] sm:h-[450px] rounded-full border border-brand-linen/40 bg-brand-beige/10 animate-pulse-slow" />
          </div>
          <ThreeHero />
          
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-sm py-1.5 px-4 rounded-full border border-brand-linen text-xs text-brand-earth shadow-sm flex items-center space-x-1.5 animate-bounce">
            <Cpu size={12} />
            <span>Hover and drag to interact with the sculpture</span>
          </div>
        </div>
      </main>

      {/* Feature Section */}
      <section id="features" className="w-full border-t border-brand-linen/60 bg-brand-beige/30 py-20 z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl font-serif font-medium text-neutral-900">Your Structured Dev Hub</h2>
            <p className="text-sm text-neutral-500 font-light">
              Four streamlined panels built with high typographic hierarchy to keep your engineering trajectory clear and distraction-free.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="bg-brand-cream/80 border border-brand-linen/50 rounded-xl p-6 space-y-4 hover:shadow-md transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-brand-terracotta/10 flex items-center justify-center text-brand-terracotta">
                <Target size={20} />
              </div>
              <h3 className="text-lg font-serif font-semibold text-neutral-900">Job Tracker</h3>
              <p className="text-xs text-neutral-500 leading-relaxed font-light">
                Structural Kanban board organizing applications by tracking states (Applied, Interview Scheduled, Rejections, Offers) with quick dropdown transitions.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-brand-cream/80 border border-brand-linen/50 rounded-xl p-6 space-y-4 hover:shadow-md transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-brand-terracotta/10 flex items-center justify-center text-brand-terracotta">
                <Compass size={20} />
              </div>
              <h3 className="text-lg font-serif font-semibold text-neutral-900">Upskilling & Roadmap</h3>
              <p className="text-xs text-neutral-500 leading-relaxed font-light">
                Task board split into Courses and Software Projects, featuring a custom terracotta priority tag system, progress metric sliders, and Next Action logs.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-brand-cream/80 border border-brand-linen/50 rounded-xl p-6 space-y-4 hover:shadow-md transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-brand-terracotta/10 flex items-center justify-center text-brand-terracotta">
                <Calendar size={20} />
              </div>
              <h3 className="text-lg font-serif font-semibold text-neutral-900">Monthly Hackathons</h3>
              <p className="text-xs text-neutral-500 leading-relaxed font-light">
                Developer hackathons list grouped clearly by Month, displaying team composition requirements, URL blocks, and submission deadline tracks.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-brand-cream/80 border border-brand-linen/50 rounded-xl p-6 space-y-4 hover:shadow-md transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-brand-terracotta/10 flex items-center justify-center text-brand-terracotta">
                <Users size={20} />
              </div>
              <h3 className="text-lg font-serif font-semibold text-neutral-900">Tech Events Selector</h3>
              <p className="text-xs text-neutral-500 leading-relaxed font-light">
                Meetups scheduler sorting upcoming engineering gatherings, with conditional layouts for Online webstreams vs. In-Person venue maps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-8 border-t border-brand-linen/30 text-center text-xs text-neutral-400 font-light z-10">
        <p>&copy; {new Date().getFullYear()} Prioritize. A calm space for thoughtful creators.</p>
      </footer>
    </div>
  );
}
