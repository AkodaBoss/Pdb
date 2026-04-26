"use client";

import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { useState } from "react";
import { BookingModal } from "./booking-modal";

export function Header() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-black/10 dark:border-white/10 bg-white/30 dark:bg-white/5 backdrop-blur-md">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-10">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 border-2 border-[var(--primary-gold)] rounded-full flex items-center justify-center font-serif italic text-[var(--primary-gold)] text-xl font-bold">P</div>
            <span className="hidden sm:inline text-xl tracking-[0.2em] font-light uppercase">Perry D. <span className="font-semibold text-[var(--primary-gold)]">Studio</span></span>
          </Link>
          <nav className="flex items-center gap-4 md:gap-6 text-xs tracking-widest uppercase font-medium mt-1">
            <Link href="/" className="hover:text-[var(--primary-gold)] opacity-70 hover:opacity-100 transition-colors">Home</Link>
            <Link href="/products" className="hover:text-[var(--primary-gold)] opacity-70 hover:opacity-100 transition-colors">Products</Link>
            
            <button 
              onClick={() => setIsBookingOpen(true)}
              className="text-[var(--primary-gold)] hover:opacity-100 transition-colors font-bold border-b border-transparent hover:border-[var(--primary-gold)]"
            >
              Book Now
            </button>
            
            <Link href="/admin" className="hidden lg:flex items-center gap-2 px-4 py-2 bg-[var(--primary-gold)]/10 dark:bg-[var(--primary-gold)]/20 border border-[var(--primary-gold)]/50 rounded-full text-[var(--primary-gold)] hover:bg-[var(--primary-gold)]/30 transition-colors">
              <span className="w-2 h-2 rounded-full bg-[var(--primary-gold)] animate-pulse"></span>
              Admin
            </Link>
            <Link href="/admin" className="lg:hidden hover:text-[var(--primary-gold)] opacity-70 hover:opacity-100 transition-colors">Admin</Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      {isBookingOpen && (
        <BookingModal onClose={() => setIsBookingOpen(false)} />
      )}
    </>
  );
}
