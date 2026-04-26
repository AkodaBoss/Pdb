"use client";

import { useSiteSettings } from "./site-settings-provider";

export function Footer() {
  const { settings } = useSiteSettings();

  return (
    <footer className="w-full border-t border-black/10 dark:border-white/5 bg-white/50 dark:bg-black/50 backdrop-blur-md relative z-10 pt-10 pb-6 px-4 md:px-10 mt-20">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10 justify-between mb-10">
        
        {/* Brand and Map Placeholder */}
        <div className="flex-1 max-w-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 border-2 border-[var(--primary-gold)] rounded-full flex items-center justify-center font-serif italic text-[var(--primary-gold)] text-xl font-bold">P</div>
            <span className="text-xl tracking-[0.2em] font-light uppercase">Perry D. <span className="font-semibold text-[var(--primary-gold)]">Studio</span></span>
          </div>
          <div className="w-full h-48 bg-black/5 dark:bg-white/5 rounded-xl border border-black/10 dark:border-white/10 overflow-hidden relative group flex items-center justify-center">
            <iframe 
              width="100%" 
              height="100%" 
              frameBorder="0" 
              scrolling="no" 
              className="grayscale dark:invert opacity-60 pointer-events-none"
              src="https://www.openstreetmap.org/export/embed.html?bbox=36.715,-1.39,36.925,-1.18&amp;layer=mapnik&amp;marker=-1.285,36.82">
            </iframe>
            <div className="absolute z-10 flex flex-col items-center opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span className="uppercase tracking-widest text-[10px] font-semibold text-black bg-white/80 px-2 py-0.5 rounded shadow-sm">Nairobi, Kenya</span>
            </div>
          </div>
        </div>

        {/* Addresses */}
        <div className="flex-[2] grid grid-cols-1 sm:grid-cols-2 gap-8 lg:gap-16">
          <div className="space-y-4">
            <h3 className="text-[var(--primary-gold)] font-medium tracking-widest uppercase text-xs">Kisumu Studio</h3>
            <p className="text-sm font-light leading-relaxed opacity-70">
              {settings?.address_kisumu || "Main Stage, Bus Park (Sasaline) Shop 6"}
            </p>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-[var(--primary-gold)] font-medium tracking-widest uppercase text-xs">Nairobi Studio</h3>
            <p className="text-sm font-light leading-relaxed opacity-70">
              {settings?.address_nairobi || "RNG Plaza, 4th Floor"}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-black/10 dark:border-white/5 pt-6 relative flex flex-col md:flex-row items-center justify-between text-[10px] uppercase tracking-[0.2em] opacity-60 gap-4">
        <span>© {new Date().getFullYear()} Perry D. Beauty Studio</span>
        
        <span className="font-semibold text-[var(--primary-gold)] md:absolute md:left-1/2 md:-translate-x-1/2 md:text-center text-center">Created by Carai Agency</span>
        
        <div className="flex gap-4">
          <span className="hidden sm:inline">Session: Active</span>
          <span>Supabase: Connected</span>
        </div>
      </div>
    </footer>
  );
}
