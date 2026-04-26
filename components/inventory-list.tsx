"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { supabase, InventoryItem } from "@/lib/supabase";
import { BookingModal } from "./booking-modal";
import { ProductModal } from "./product-modal";

export function InventoryList({ filters }: { filters?: { category?: string } }) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<InventoryItem | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null);

  useEffect(() => {
    async function fetchInventory() {
      // If we don't have Supabase configured, load fallback items
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
        let fallbackItems: InventoryItem[] = [
          { id: "1", name: "Classic Manicure", description: "Immaculate nail care.", price: 25, image_url: "https://picsum.photos/seed/manicure/400/300", category: "salon", stock_count: 0 },
          { id: "2", name: "Premium Leather Bag", description: "Elegant styling for any occasion.", price: 150, image_url: "https://picsum.photos/seed/bag/400/300", category: "ecommerce", stock_count: 5 },
          { id: "3", name: "Bridal Makeup", description: "Look flawless on your special day.", price: 120, image_url: "https://picsum.photos/seed/makeup/400/300", category: "salon", stock_count: 0 },
          { id: "4", name: "Stiletto Heels", description: "Stand tall. Stand proud.", price: 85, image_url: "https://picsum.photos/seed/heels/400/300", category: "ecommerce", stock_count: 0 },
        ];
        
        if (filters?.category) {
           fallbackItems = fallbackItems.filter(i => i.category === filters.category);
        }
        
        setItems(fallbackItems);
        setLoading(false);
        return;
      }

      let query = supabase.from("inventory").select("*").order("name");
      if (filters?.category) {
         query = query.eq("category", filters.category);
      }
      
      const { data, error } = await query;
      if (data && !error) {
        setItems(data as InventoryItem[]);
      }
      setLoading(false);
    }
    fetchInventory();
  }, [filters]);

  if (loading) {
    return <div className="py-24 text-center">Loading collections...</div>;
  }

  return (
    <>
      <section className="py-12 relative z-10 w-full max-w-7xl mx-auto">
        {!filters && (
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-light uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[var(--primary-gold)]"></span>
              Curated Collection
            </h2>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.15, ease: "easeOut" }}
              className="group bg-black/5 dark:bg-white/5 backdrop-blur-md border border-black/10 dark:border-white/10 rounded-2xl p-4 flex flex-col cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 transition-all hover:scale-[1.02] relative"
              onClick={() => {
                if (item.category === "ecommerce" && item.stock_count === 0) return; // Prevent opening if out of stock, or leave it clickable to see details
                item.category === "salon" ? setSelectedService(item) : setSelectedProduct(item);
              }}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] uppercase tracking-widest text-[var(--primary-gold)]">
                  {item.category === "salon" ? "Signature Service" : "Featured Product"}
                </span>
              </div>
              
              <div className="flex gap-4 items-center flex-1 relative">
                <div className="relative w-20 h-20 bg-black/5 dark:bg-neutral-800 rounded-lg border border-black/10 dark:border-white/5 overflow-hidden flex items-center justify-center shrink-0">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal" />
                  ) : (
                    <div className="text-xs text-center opacity-40">No Image</div>
                  )}
                  {item.category === "ecommerce" && item.stock_count === 0 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
                      <span className="text-[10px] font-bold text-white uppercase text-center leading-tight tracking-wider transform -rotate-12 bg-red-600 px-1 py-0.5">Out of<br/>Stock</span>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium truncate ${item.category === "ecommerce" && item.stock_count === 0 ? "opacity-50" : ""}`}>{item.name}</div>
                  <div className={`text-[var(--primary-gold)] font-mono text-xs mt-1 ${item.category === "ecommerce" && item.stock_count === 0 ? "opacity-50" : ""}`}>${item.price}</div>
                  
                  <div className="flex gap-1 mt-2">
                    <span className="text-yellow-500 text-[10px]">★★★★★</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {selectedService && (
        <BookingModal service={selectedService} onClose={() => setSelectedService(null)} />
      )}
      
      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </>
  );
}
