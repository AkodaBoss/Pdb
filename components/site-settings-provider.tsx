"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase, SiteSettings } from "@/lib/supabase";

type SiteSettingsContextType = {
  settings: SiteSettings | null;
  setSettings: (settings: SiteSettings) => void;
};

const SiteSettingsContext = createContext<SiteSettingsContextType>({
  settings: null,
  setSettings: () => {},
});

export const useSiteSettings = () => useContext(SiteSettingsContext);

const fallbackSettings: SiteSettings = {
  id: "fallback",
  business_name: "Perry D. Beauty Studio",
  primary_gold_hex: "#D4AF37",
  address_kisumu: "KISUMU Main Stage, Bus Park(Sasaline) Shop 6",
  address_nairobi: "Nairobi, RNG plaza",
  is_maintenance_mode: false,
};

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings | null>(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY") {
      return fallbackSettings;
    }
    return null;
  });

  useEffect(() => {
    // Already set to fallback because Supabase isn't configured
    if (settings?.id === "fallback") return;

    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .limit(1)
        .single();

      if (data && !error) {
        setSettings(data as SiteSettings);
      } else {
        const initialSettings: Omit<SiteSettings, "id"> = { ...fallbackSettings };
        const { data: newRow, error: insertError } = await supabase
          .from("site_settings")
          .insert(initialSettings)
          .select()
          .single();

        if (newRow && !insertError) {
          setSettings(newRow as SiteSettings);
        } else {
          setSettings(fallbackSettings);
        }
      }
    };

    fetchSettings();

    const channel = supabase
      .channel("custom-all-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "site_settings" },
        (payload) => {
          setSettings(payload.new as SiteSettings);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // Exclude settings?.id since this effect should only mount once.

  // Update dynamic CSS variable
  useEffect(() => {
    if (settings?.primary_gold_hex) {
      document.documentElement.style.setProperty(
        "--primary-gold",
        settings.primary_gold_hex
      );
    }
  }, [settings?.primary_gold_hex]);

  return (
    <SiteSettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
