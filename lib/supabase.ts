import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://stub.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "stub-key";

// Create a single supabase client for interacting with your database
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type SiteSettings = {
  id: string;
  business_name: string;
  primary_gold_hex: string;
  address_kisumu: string;
  address_nairobi: string;
  is_maintenance_mode: boolean;
};

export type InventoryItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: "salon" | "ecommerce";
  stock_count: number;
};

export type Appointment = {
  appointment_id: string;
  customer_name: string;
  customer_email: string;
  service_id: string;
  appointment_time: string;
  status: "booked" | "completed" | "cancelled";
};

export type Review = {
  review_id: string;
  inventory_id: string;
  customer_name: string;
  rating: number;
  review_text: string;
};
