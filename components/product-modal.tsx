import { useState, useEffect } from "react";
import { X, Star, Minus, Plus, ShoppingBag } from "lucide-react";
import { supabase, InventoryItem, Review } from "@/lib/supabase";

export function ProductModal({ product, onClose }: { product: InventoryItem, onClose: () => void }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [mainImage, setMainImage] = useState(product.image_url);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState("Black");

  // Mock Thumbnails based on primary image
  const thumbnails = [
    product.image_url,
    product.image_url ? product.image_url + "?1" : "",
    product.image_url ? product.image_url + "?2" : "",
    product.image_url ? product.image_url + "?3" : "",
  ].filter(Boolean);

  useEffect(() => {
    async function fetchReviews() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
        setReviews([
          { review_id: "1", inventory_id: product.id, customer_name: "John Doe", rating: 5, review_text: "Absolutely stunning quality!" }
        ]);
        return;
      }
      const { data } = await supabase.from("reviews").select("*").eq("inventory_id", product.id);
      if (data) setReviews(data as Review[]);
    }
    fetchReviews();
  }, [product.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
      setReviews([...reviews, { review_id: Date.now().toString(), inventory_id: product.id, customer_name: name, rating, review_text: text }]);
      setText("");
      setName("");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.from("reviews").insert({
      inventory_id: product.id,
      customer_name: name,
      rating,
      review_text: text,
    }).select().single();

    if (error) {
      alert("Failed to submit review");
    } else {
      setReviews([...reviews, data as Review]);
      setText("");
      setName("");
    }
    setLoading(false);
  };

  const addToCart = () => {
    alert(`Added ${quantity} of ${product.name} (Size: ${selectedSize}, Color: ${selectedColor}) to cart!`);
    onClose();
  };

  const avgRating = reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : "New";
  const outOfStock = product.stock_count === 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
      <div className="bg-white dark:bg-[#111] rounded-3xl w-full max-w-5xl overflow-hidden border border-black/10 dark:border-white/10 relative flex flex-col lg:flex-row h-[90vh] lg:h-[700px] shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 z-50 p-2 bg-black/10 dark:bg-white/10 backdrop-blur-md rounded-full text-black dark:text-white hover:bg-black/20 dark:hover:bg-white/20 transition-all">
          <X className="w-5 h-5" />
        </button>
        
        {/* Left Side: Images */}
        <div className="lg:w-1/2 relative bg-gray-50 dark:bg-[#1a1a1a] p-8 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-black/10 dark:border-white/10">
          <div className="flex-1 flex items-center justify-center w-full max-h-[400px] relative mb-6">
             {mainImage ? (
                <img src={mainImage} alt={product.name} className={`w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal ${outOfStock ? "opacity-50 grayscale" : ""}`} />
             ) : (
                <div className="text-gray-400">No Image Available</div>
             )}
             {outOfStock && (
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <span className="bg-black text-white text-3xl font-bold uppercase tracking-[0.2em] px-8 py-4 -rotate-12 outline outline-4 outline-black border-4 border-white shadow-2xl">Out of Stock</span>
               </div>
             )}
          </div>
          
          {/* Thumbnails */}
          {thumbnails.length > 1 && (
            <div className="flex gap-4 justify-center mt-auto">
              {thumbnails.map((thumb, idx) => (
                <button
                  key={idx}
                  onClick={() => setMainImage(thumb)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${mainImage === thumb ? "border-[var(--primary-gold)] scale-110 shadow-md" : "border-transparent opacity-50 hover:opacity-100"}`}
                >
                  <img src={thumb} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Details & Reviews */}
        <div className="lg:w-1/2 flex flex-col h-full bg-white dark:bg-[#111]">
          <div className="flex-1 overflow-y-auto">
            {/* Details Section */}
            <div className="p-8 pb-6 border-b border-black/10 dark:border-white/10 shrink-0">
              <span className="text-[10px] uppercase tracking-widest text-[var(--primary-gold)] mb-2 block font-semibold">Premium Product</span>
              <h2 className="text-3xl font-serif font-bold leading-tight">{product.name}</h2>
              
              <div className="flex items-center gap-3 mt-3">
                <div className="flex text-[var(--primary-gold)]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.round(Number(avgRating)) ? 'fill-current' : 'opacity-30'}`} />
                  ))}
                </div>
                <span className="text-sm font-medium">{avgRating}</span>
                <span className="text-xs opacity-50">({reviews.length} reviews)</span>
              </div>
              
              <p className="text-3xl font-light mt-6 font-mono">${product.price}</p>
              <div className="mt-6 space-y-4 text-sm opacity-80 leading-relaxed font-light">
                <p>{product.description}</p>
                <p>Designed with meticulous attention to detail at Perry D. Studio. Elevate your everyday style with our luxurious materials and exceptional craftsmanship. Perfect for those who demand nothing but the absolute best.</p>
              </div>

              {/* Options */}
              <div className="mt-8 grid grid-cols-2 gap-6">
                <div>
                  <div className="text-[10px] uppercase tracking-widest opacity-50 mb-3 font-semibold">Size Options</div>
                  <div className="flex flex-wrap gap-2">
                    {["S", "M", "L"].map(size => (
                      <button 
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`w-10 h-10 rounded text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed ${selectedSize === size ? "bg-black text-white dark:bg-white dark:text-black shadow-md" : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"}`}
                        disabled={outOfStock}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest opacity-50 mb-3 font-semibold">Color Options</div>
                  <div className="flex gap-2 text-sm font-medium">
                    <button onClick={() => setSelectedColor("Black")} disabled={outOfStock} className={`w-8 h-8 rounded-full bg-[#111] ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#111] transition-all disabled:opacity-50 disabled:cursor-not-allowed ${selectedColor === "Black" ? "ring-[var(--primary-gold)]" : "ring-transparent"}`}></button>
                    <button onClick={() => setSelectedColor("Gold")} disabled={outOfStock} className={`w-8 h-8 rounded-full bg-[var(--primary-gold)] ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#111] transition-all disabled:opacity-50 disabled:cursor-not-allowed ${selectedColor === "Gold" ? "ring-[var(--primary-gold)]" : "ring-transparent"}`}></button>
                    <button onClick={() => setSelectedColor("Cream")} disabled={outOfStock} className={`w-8 h-8 rounded-full bg-[#f5f5dc] border border-black/10 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#111] transition-all disabled:opacity-50 disabled:cursor-not-allowed ${selectedColor === "Cream" ? "ring-[var(--primary-gold)]" : "ring-transparent"}`}></button>
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews List */}
            <div className="p-8 space-y-6">
              <h3 className="font-semibold uppercase tracking-widest text-xs flex items-center gap-2">
                <span className="w-1.5 h-4 bg-[var(--primary-gold)] block"></span>
                Customer Reviews
              </h3>
              {reviews.length === 0 && <p className="text-sm opacity-50 italic">No reviews yet.</p>}
              {reviews.map(r => (
                <div key={r.review_id} className="border-b border-black/5 dark:border-white/5 pb-6 last:border-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm">{r.customer_name}</span>
                    <div className="flex text-[var(--primary-gold)]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < r.rating ? 'fill-current' : 'opacity-30'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm opacity-70 leading-relaxed font-light">{r.review_text}</p>
                </div>
              ))}

              <form onSubmit={handleSubmit} className="bg-black/5 dark:bg-white/5 p-6 rounded-2xl space-y-4">
                 <h4 className="font-semibold text-xs uppercase tracking-widest">Write a Review</h4>
                 <div className="flex gap-1 py-1">
                   {Array.from({ length: 5 }).map((_, i) => (
                     <button key={i} type="button" onClick={() => setRating(i + 1)} className={`${i < rating ? 'text-[var(--primary-gold)]' : 'text-gray-300 dark:text-gray-600'} hover:scale-110 transition-transform`}>
                       <Star className="w-5 h-5 fill-current" />
                     </button>
                   ))}
                 </div>
                 <input required value={name} onChange={e => setName(e.target.value)} placeholder="Your Name" className="w-full px-4 py-3 text-sm border border-black/10 dark:border-white/10 rounded-xl bg-white dark:bg-black/40 outline-none focus:border-[var(--primary-gold)] transition-colors" />
                 <textarea required value={text} onChange={e => setText(e.target.value)} placeholder="Share your thoughts..." className="w-full px-4 py-3 text-sm border border-black/10 dark:border-white/10 rounded-xl bg-white dark:bg-black/40 h-24 resize-none outline-none focus:border-[var(--primary-gold)] transition-colors" />
                 <button disabled={loading} type="submit" className="bg-[var(--primary-gold)]/20 text-[var(--primary-gold)] border border-[var(--primary-gold)]/50 px-6 py-3 text-xs rounded-xl font-bold uppercase tracking-widest hover:bg-[var(--primary-gold)] hover:text-white dark:hover:text-black disabled:opacity-50 transition-all w-full md:w-auto">
                   {loading ? "Submitting..." : "Submit Review"}
                 </button>
              </form>
            </div>
          </div>

          {/* Add to Cart Actions (Sticky Bottom) */}
          <div className="p-6 border-t border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#111]/80 backdrop-blur-md shrink-0 flex gap-4">
            <div className="flex items-center bg-black/5 dark:bg-white/5 rounded-xl border border-black/10 dark:border-white/10 overflow-hidden h-14">
              <button disabled={outOfStock} onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 h-full hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed">
                <Minus className="w-4 h-4" />
              </button>
              <div className="w-10 text-center font-mono text-sm font-semibold">{quantity}</div>
              <button disabled={outOfStock} onClick={() => setQuantity(quantity + 1)} className="px-4 h-full hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <button 
              disabled={outOfStock}
              onClick={addToCart} 
              className="flex-1 flex items-center justify-center gap-2 bg-[var(--primary-gold)] text-white dark:text-black h-14 rounded-xl font-bold uppercase tracking-widest hover:brightness-110 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed shadow-[0_0_15px_rgba(212,175,55,0.2)] transition-all"
            >
              <ShoppingBag className="w-5 h-5" />
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
