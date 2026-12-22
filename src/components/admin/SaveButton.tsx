"use client";

import { useFormStatus } from "react-dom";
import { Check, LoaderCircle, Send } from "lucide-react";

export function SaveButton({ label = "Save changes", published }: { label?: string; published?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="button button--primary cms-save" type="submit" disabled={pending}>
      {pending ? <LoaderCircle size={16} className="spin" /> : published ? <Check size={16} /> : <Send size={15} />}
      {pending ? "Saving…" : label}
    </button>
  );
}
