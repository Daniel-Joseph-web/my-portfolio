"use client";

import { useEffect } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function getVisitorKey() {
  const key = "mechanizo_visitor_key";
  let value = window.localStorage.getItem(key);
  if (!value) { value = crypto.randomUUID(); window.localStorage.setItem(key, value); }
  return value;
}
async function record(eventType: "page_view" | "cv_download", path: string) {
  try {
    const { error } = await createSupabaseBrowserClient().from("portfolio_analytics").insert({ event_type: eventType, path: path.slice(0, 500), visitor_key: getVisitorKey() });
    if (error && process.env.NODE_ENV !== "production") console.info("Portfolio analytics unavailable", error.message);
  } catch { /* Analytics is optional and never blocks the portfolio. */ }
}
export function PortfolioAnalytics() {
  useEffect(() => {
    void record("page_view", window.location.pathname);
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>('a[data-analytics="cv"]');
      if (link) void record("cv_download", link.pathname || window.location.pathname);
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);
  return null;
}
