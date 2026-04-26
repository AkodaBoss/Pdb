import { useState, useEffect } from "react";
import { format, addDays, startOfHour, addHours } from "date-fns";
import { X } from "lucide-react";
import { supabase, InventoryItem } from "@/lib/supabase";

export function BookingModal({ service, onClose }: { service?: InventoryItem, onClose: () => void }) {
  const [date, setDate] = useState<Date>(startOfHour(addDays(new Date(), 1)));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(service?.id || "");
  const [services, setServices] = useState<InventoryItem[]>(service ? [service] : []);

  useEffect(() => {
    if (service) return;

    async function fetchServices() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
        setServices([
          { id: "1", name: "Classic Manicure", description: "Immaculate nail care.", price: 25, image_url: "", category: "salon", stock_count: 0 },
          { id: "3", name: "Bridal Makeup", description: "Look flawless on your special day.", price: 120, image_url: "", category: "salon", stock_count: 0 },
        ]);
        return;
      }
      const { data } = await supabase.from("inventory").select("*").eq("category", "salon").order("name");
      if (data) {
        setServices(data as InventoryItem[]);
      }
    }
    fetchServices();
  }, [service]);

  // Generate some available time slots
  const timeSlots = Array.from({ length: 6 }).map((_, i) => addHours(startOfHour(addDays(new Date(), 1)), 9 + i));

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServiceId) {
      alert("Please select a service");
      return;
    }

    setLoading(true);

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
      alert("Booking saved in memory! (Supabase not configured)");
      setLoading(false);
      onClose();
      return;
    }

    const { error } = await supabase.from("appointments").insert({
      customer_name: name,
      customer_email: email,
      service_id: selectedServiceId,
      appointment_time: date.toISOString(),
      status: "booked",
    });

    if (error) {
      alert("Error booking appointment: " + error.message);
    } else {
      alert("Appointment booked successfully!");
      onClose();
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-lg overflow-hidden border border-black/10 dark:border-white/10 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-black dark:hover:text-white">
          <X className="w-6 h-6" />
        </button>
        
        <div className="p-8">
          <h2 className="text-2xl font-serif font-bold mb-2">Book Appointment</h2>
          {service ? (
            <p className="text-gray-500 mb-6">{service.name} • ${service.price}</p>
          ) : (
            <p className="text-gray-500 mb-6">Select a service and time</p>
          )}

          <form onSubmit={handleBook} className="space-y-6">
            {!service && (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Select Service</label>
                <select 
                  required
                  value={selectedServiceId} 
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full mt-1 p-3 bg-gray-50 dark:bg-[#2A2A2A] border border-black/10 dark:border-white/10 rounded-md focus:outline-none focus:border-[var(--primary-gold)]"
                >
                  <option value="" disabled>Select a service...</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - ${s.price}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Select Time</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {timeSlots.map(slot => (
                  <button
                    key={slot.toISOString()}
                    type="button"
                    onClick={() => setDate(slot)}
                    className={`p-2 text-sm border rounded hover:border-[var(--primary-gold)] transition-colors ${date.getTime() === slot.getTime() ? 'border-[var(--primary-gold)] bg-[var(--primary-gold)]/10 text-[var(--primary-gold)]' : 'border-black/10 dark:border-white/10'}`}
                  >
                    {format(slot, "h:mm a")}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Name</label>
                <input required value={name} onChange={e => setName(e.target.value)} className="w-full mt-1 p-3 bg-gray-50 dark:bg-[#2A2A2A] border border-black/10 dark:border-white/10 rounded-md focus:outline-none focus:border-[var(--primary-gold)]" placeholder="Your name" />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Email</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full mt-1 p-3 bg-gray-50 dark:bg-[#2A2A2A] border border-black/10 dark:border-white/10 rounded-md focus:outline-none focus:border-[var(--primary-gold)]" placeholder="Your email" />
              </div>
            </div>

            <button disabled={loading || !selectedServiceId} type="submit" className="w-full bg-[var(--primary-gold)] text-white p-4 rounded-md font-bold uppercase tracking-widest hover:bg-opacity-90 disabled:opacity-50 transition-all">
              {loading ? "Confirming..." : "Confirm Booking"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
