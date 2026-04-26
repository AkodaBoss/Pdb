"use client";

import { InventoryList } from "@/components/inventory-list";
import { motion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";

export default function ProductsPage() {
  return (
    <div className="py-12 relative z-10 w-full max-w-7xl mx-auto">
      <div className="flex flex-col items-center justify-center text-center mb-16 space-y-4">
        <ShoppingBag className="w-12 h-12 text-[var(--primary-gold)] opacity-50 mb-4" />
        <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight">Our Collection</h1>
        <p className="text-sm uppercase tracking-[0.2em] opacity-60">Exquisite Products for You</p>
      </div>
      
      <InventoryList filters={{ category: "ecommerce" }} />
    </div>
  );
}
