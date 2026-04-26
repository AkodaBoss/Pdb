"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { supabase, SiteSettings, Appointment, InventoryItem } from "@/lib/supabase";
import { useSiteSettings } from "@/components/site-settings-provider";
import { format } from "date-fns";
import { Lock } from "lucide-react";

export default function AdminDashboard() {
  const { settings, setSettings } = useSiteSettings();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [stockUpdates, setStockUpdates] = useState<{ [id: string]: number }>({});
  const [loading, setLoading] = useState(true);
  const [loadingInventory, setLoadingInventory] = useState(true);
  const [activeTab, setActiveTab] = useState<"settings" | "appointments">("settings");
  
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<SiteSettings>({
    defaultValues: settings || undefined,
  });

  useEffect(() => {
    async function checkSession() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
        return; // Use mock auth
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (session) setIsAuthenticated(true);
    }
    checkSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY") {
      const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
      if (error) {
        alert("Login failed: " + error.message);
      } else {
        setIsAuthenticated(true);
      }
    } else {
      if (authEmail === 'admin@perrydstudio.com' && authPassword === 'admin') {
        setIsAuthenticated(true);
      } else {
        alert("Invalid credentials. For preview, use: admin@perrydstudio.com / admin");
      }
    }
    setAuthLoading(false);
  };

  useEffect(() => {
    if (settings && settings.id !== "fallback") {
      reset(settings);
    }
  }, [settings, reset]);

  useEffect(() => {
    if (!isAuthenticated) return;
    async function fetchAppointments() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
        setAppointments([
          { appointment_id: "1", customer_name: "Jane Doe", customer_email: "jane@example.com", service_id: "S1", appointment_time: new Date().toISOString(), status: "booked" },
        ]);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.from("appointments").select("*").order("appointment_time", { ascending: false });
      if (data && !error) {
        setAppointments(data as Appointment[]);
      }
      setLoading(false);
    }
    fetchAppointments();
  }, []);

  useEffect(() => {
    async function fetchInventory() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
        setInventoryItems([
          { id: "1", name: "Classic Manicure", description: "Immaculate nail care.", price: 25, image_url: "https://picsum.photos/seed/manicure/400/300", category: "salon", stock_count: 0 },
          { id: "2", name: "Premium Leather Bag", description: "Elegant styling for any occasion.", price: 150, image_url: "https://picsum.photos/seed/bag/400/300", category: "ecommerce", stock_count: 5 },
          { id: "3", name: "Bridal Makeup", description: "Look flawless on your special day.", price: 120, image_url: "https://picsum.photos/seed/makeup/400/300", category: "salon", stock_count: 0 },
          { id: "4", name: "Stiletto Heels", description: "Stand tall. Stand proud.", price: 85, image_url: "https://picsum.photos/seed/heels/400/300", category: "ecommerce", stock_count: 10 },
        ]);
        setLoadingInventory(false);
        return;
      }
      const { data, error } = await supabase.from("inventory").select("*").order("name");
      if (data && !error) {
        setInventoryItems(data as InventoryItem[]);
      }
      setLoadingInventory(false);
    }
    fetchInventory();
  }, []);

  const onSettingsSubmit = async (data: SiteSettings) => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
      setSettings(data);
      alert("Settings updated in memory (Supabase not configured)");
      return;
    }

    if (data.id === "fallback") {
       alert("Cannot save fallback settings to database. Please configure Supabase keys first.");
       return;
    }

    const { error } = await supabase
      .from("site_settings")
      .update({
        business_name: data.business_name,
        primary_gold_hex: data.primary_gold_hex,
        address_kisumu: data.address_kisumu,
        address_nairobi: data.address_nairobi,
        is_maintenance_mode: data.is_maintenance_mode,
      })
      .eq("id", data.id);

    if (error) {
      alert("Failed to update settings: " + error.message);
    } else {
      alert("Settings updated successfully!");
    }
  };

  const updateAppointmentStatus = async (id: string, status: Appointment["status"]) => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
      setAppointments(appointments.map(app => app.appointment_id === id ? { ...app, status } : app));
      return;
    }

    const { error } = await supabase
      .from("appointments")
      .update({ status })
      .eq("appointment_id", id);

    if (!error) {
      setAppointments(appointments.map(app => app.appointment_id === id ? { ...app, status } : app));
    } else {
      alert("Failed to update appointment: " + error.message);
    }
  };

  const handleStockUpdateChange = (id: string, value: string) => {
    const num = parseInt(value, 10);
    setStockUpdates(prev => ({
      ...prev,
      [id]: isNaN(num) ? 0 : num
    }));
  };

  const saveStockUpdates = async () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
      alert("Stock updated in memory! (Supabase not configured)");
      setInventoryItems(items => items.map(item => ({
        ...item,
        stock_count: stockUpdates[item.id] !== undefined ? stockUpdates[item.id] : item.stock_count
      })));
      setStockUpdates({});
      return;
    }

    const updates = Object.entries(stockUpdates).map(([id, stock_count]) => ({
      id,
      stock_count
    }));

    if (updates.length === 0) {
      alert("No stock changes to save.");
      return;
    }

    let hasError = false;
    for (const update of updates) {
      const { error } = await supabase.from("inventory").update({ stock_count: update.stock_count }).eq("id", update.id);
      if (error) {
        hasError = true;
        console.error(error);
      }
    }

    if (!hasError) {
      alert("Stock updated successfully!");
      setInventoryItems(items => items.map(item => ({
        ...item,
        stock_count: stockUpdates[item.id] !== undefined ? stockUpdates[item.id] : item.stock_count
      })));
      setStockUpdates({});
    } else {
      alert("Some updates failed. Please check console.");
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl relative z-10">
      {!isAuthenticated ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="bg-black/5 dark:bg-white/5 backdrop-blur-md border border-black/10 dark:border-white/10 p-8 rounded-3xl w-full max-w-md">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 border border-[var(--primary-gold)] rounded-full flex items-center justify-center bg-[var(--primary-gold)]/10 text-[var(--primary-gold)]">
                <Lock className="w-6 h-6" />
              </div>
            </div>
            <h1 className="text-2xl font-serif text-center mb-2">Admin Login</h1>
            <p className="text-center text-xs uppercase tracking-widest opacity-50 mb-8">Secure Access Only</p>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-wider opacity-50">Email Address</label>
                <input required type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} className="w-full px-4 py-3 bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-xl outline-none focus:border-[var(--primary-gold)] transition-colors text-sm" placeholder="admin@perrydstudio.com" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-wider opacity-50">Password</label>
                <input required type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} className="w-full px-4 py-3 bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-xl outline-none focus:border-[var(--primary-gold)] transition-colors text-sm" placeholder="••••••••" />
              </div>
              <button disabled={authLoading} type="submit" className="w-full py-4 mt-2 bg-[var(--primary-gold)] text-white dark:text-black rounded-xl font-bold uppercase tracking-widest hover:opacity-90 disabled:opacity-50 transition-all text-sm shadow-[0_0_15px_rgba(212,175,55,0.3)]">
                {authLoading ? "Authenticating..." : "Login"}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <>
          <h1 className="text-4xl font-light mb-8 uppercase tracking-widest">Admin<span className="font-semibold text-[var(--primary-gold)]">Dashboard</span></h1>
          
          <div className="flex gap-4 mb-8 border-b border-black/10 dark:border-white/10 pb-4">
        <button
          onClick={() => setActiveTab("settings")}
          className={`font-semibold uppercase tracking-wider text-sm px-4 py-2 ${activeTab === "settings" ? "text-[var(--primary-gold)] border-b-2 border-[var(--primary-gold)]" : "text-gray-500 hover:text-black dark:hover:text-white"}`}
        >
          Site Settings
        </button>
        <button
          onClick={() => setActiveTab("appointments")}
          className={`font-semibold uppercase tracking-wider text-sm px-4 py-2 ${activeTab === "appointments" ? "text-[var(--primary-gold)] border-b-2 border-[var(--primary-gold)]" : "text-gray-500 hover:text-black dark:hover:text-white"}`}
        >
          Appointments
        </button>
      </div>

      {activeTab === "settings" && (
        <div className="space-y-8">
          <form onSubmit={handleSubmit(onSettingsSubmit)} className="bg-black/5 dark:bg-[#222] backdrop-blur-md p-8 border border-black/10 dark:border-white/10 rounded-3xl space-y-6">
             <div className="flex items-center justify-between mb-8 border-b border-black/10 dark:border-white/10 pb-4">
               <h2 className="text-xl font-light uppercase tracking-widest flex items-center gap-2">
                 <span className="w-1.5 h-6 bg-[var(--primary-gold)]"></span>
                 Admin Control
               </h2>
               <span className="text-[10px] bg-green-500/20 text-green-700 dark:text-green-400 px-2 py-1 rounded border border-green-500/30 uppercase tracking-tighter">Live Sync: Supabase</span>
             </div>
             
             <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] uppercase tracking-wider opacity-50">Business Name</label>
                  <input {...register("business_name")} className="w-full bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-lg px-4 py-3 text-sm outline-none focus:border-[var(--primary-gold)] transition-colors" />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] uppercase tracking-wider opacity-50 flex items-center justify-between">
                    Primary Gold Hex Code
                  </label>
                  <div className="flex gap-3">
                    <input type="text" {...register("primary_gold_hex")} className="flex-1 bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-lg px-4 py-3 text-sm font-mono text-[var(--primary-gold)] outline-none focus:border-[var(--primary-gold)] transition-colors uppercase" />
                    <div className="w-12 h-12 shrink-0 rounded-lg shadow-[0_0_15px_rgba(212,175,55,0.4)] border border-black/10 dark:border-white/10 overflow-hidden relative cursor-pointer">
                      <input type="color" {...register("primary_gold_hex")} className="absolute inset-[-10px] w-20 h-20 opacity-0 cursor-pointer pointer-events-auto" style={{ backgroundColor: settings?.primary_gold_hex }} />
                      <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: settings?.primary_gold_hex }}></div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] uppercase tracking-wider opacity-50">Update Kisumu Address</label>
                  <textarea {...register("address_kisumu")} className="w-full bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-lg px-4 py-3 text-xs leading-relaxed outline-none h-20 resize-none focus:border-[var(--primary-gold)] transition-colors"></textarea>
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] uppercase tracking-wider opacity-50">Update Nairobi Address</label>
                  <textarea {...register("address_nairobi")} className="w-full bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-lg px-4 py-3 text-xs leading-relaxed outline-none h-20 resize-none focus:border-[var(--primary-gold)] transition-colors"></textarea>
                </div>
             </div>

             <button disabled={isSubmitting} type="submit" className="w-full py-4 mt-6 bg-black/5 dark:bg-white/5 border border-[var(--primary-gold)]/50 rounded-xl text-[var(--primary-gold)] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[var(--primary-gold)] hover:text-white dark:hover:text-black transition-all disabled:opacity-50">
                {isSubmitting ? "Deploying..." : "Deploy Live Changes"}
             </button>
          </form>

          <div className="bg-black/5 dark:bg-[#222] backdrop-blur-md p-8 border border-black/10 dark:border-white/10 rounded-3xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-black/10 dark:border-white/10 pb-4">
               <h2 className="text-xl font-light uppercase tracking-widest flex items-center gap-2">
                 <span className="w-1.5 h-6 bg-[var(--primary-gold)]"></span>
                 Inventory Management
               </h2>
               <button onClick={saveStockUpdates} className="px-6 py-3 bg-[var(--primary-gold)]/10 dark:bg-[var(--primary-gold)]/20 border border-[var(--primary-gold)]/50 rounded-xl text-[var(--primary-gold)] text-xs uppercase tracking-[0.1em] font-semibold hover:bg-[var(--primary-gold)] hover:text-white dark:hover:text-black transition-all">
                 Save Stock Updates
               </button>
            </div>
            
            {loadingInventory ? (
               <div className="text-sm opacity-50 uppercase tracking-widest">Loading inventory...</div>
            ) : inventoryItems.length === 0 ? (
               <div className="text-sm opacity-50 uppercase tracking-widest italic">No items found.</div>
            ) : (
              <div className="space-y-4">
                {inventoryItems.map(item => (
                  <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white/50 dark:bg-black/20 border border-black/5 dark:border-white/5 rounded-xl hover:border-black/20 dark:hover:border-white/20 transition-all">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-black/5 dark:bg-white/5 rounded overflow-hidden flex items-center justify-center shrink-0">
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.name} className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal" />
                          ) : (
                            <div className="text-[8px] text-center opacity-40">No<br/>Img</div>
                          )}
                       </div>
                       <div>
                         <div className="text-xs px-2 py-0.5 bg-black/5 dark:bg-white/5 rounded font-mono uppercase text-[var(--primary-gold)] mb-1 inline-block">{item.category}</div>
                         <div className="font-semibold text-sm">{item.name}</div>
                         <div className="text-xs opacity-50 font-mono mt-0.5">${item.price}</div>
                       </div>
                    </div>
                    <div className="flex items-center gap-3">
                       <label className="text-[10px] uppercase tracking-wider opacity-50">Stock</label>
                       <input 
                         type="number"
                         min="0"
                         value={stockUpdates[item.id] !== undefined ? stockUpdates[item.id] : item.stock_count}
                         onChange={(e) => handleStockUpdateChange(item.id, e.target.value)}
                         className="w-20 bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-center outline-none focus:border-[var(--primary-gold)] transition-colors font-mono"
                       />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "appointments" && (
        <div className="bg-black/5 dark:bg-[#222] backdrop-blur-md p-8 border border-black/10 dark:border-white/10 rounded-3xl">
           <div className="flex items-center justify-between mb-8 border-b border-black/10 dark:border-white/10 pb-4">
             <h2 className="text-xl font-light uppercase tracking-widest flex items-center gap-2">
               <span className="w-1.5 h-6 bg-[var(--primary-gold)]"></span>
               Pending Appointments
             </h2>
           </div>
           
           {loading ? (
             <div>Loading...</div>
           ) : appointments.length === 0 ? (
             <div className="text-gray-500 italic">No appointments found.</div>
           ) : (
             <div className="overflow-x-auto">
               <table className="w-full text-left">
                 <thead>
                   <tr className="border-b border-black/10 dark:border-white/10 text-xs font-bold uppercase tracking-widest text-gray-500">
                     <th className="py-4 font-normal">Customer</th>
                     <th className="py-4 font-normal">Date & Time</th>
                     <th className="py-4 font-normal">Service ID</th>
                     <th className="py-4 font-normal">Status</th>
                     <th className="py-4 font-normal text-right">Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   {appointments.map((app) => (
                     <tr key={app.appointment_id} className="border-b border-black/5 dark:border-white/5 last:border-0 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                       <td className="py-4">
                         <div className="font-semibold">{app.customer_name}</div>
                         <div className="text-xs text-gray-500">{app.customer_email}</div>
                       </td>
                       <td className="py-4 text-sm font-medium">
                         {format(new Date(app.appointment_time), "MMM d, yyyy h:mm a")}
                       </td>
                       <td className="py-4 text-sm">
                         {app.service_id.slice(0, 8)}...
                       </td>
                       <td className="py-4">
                         <span className={`text-xs px-2 py-1 rounded-full uppercase tracking-wider font-bold ${
                           app.status === 'booked' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                           app.status === 'completed' ? 'bg-green-100 text-green-800 border border-green-200' :
                           'bg-red-100 text-red-800 border border-red-200'
                         }`}>
                           {app.status}
                         </span>
                       </td>
                       <td className="py-4 text-right space-x-2">
                         <select
                           value={app.status}
                           onChange={(e) => updateAppointmentStatus(app.appointment_id, e.target.value as Appointment["status"])}
                           className="bg-white dark:bg-[#222] border border-black/10 dark:border-white/10 rounded px-2 py-1 text-sm focus:outline-none"
                         >
                           <option value="booked">Booked</option>
                           <option value="completed">Completed</option>
                           <option value="cancelled">Cancelled</option>
                         </select>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           )}
        </div>
      )}
        </>
      )}
    </div>
  );
}
