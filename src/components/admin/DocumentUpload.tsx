"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { FileUp, LoaderCircle } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getCurrentFirebaseUser } from "@/lib/firebase/client";

export function DocumentUpload({ onUploaded }: { onUploaded: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]; event.currentTarget.value = "";
    if (!file) return;
    if (file.type !== "application/pdf" || file.size > 50 * 1024 * 1024) { setNotice("Choose a PDF smaller than 50 MB."); return; }
    setBusy(true); setNotice("");
    try {
      const supabase = createSupabaseBrowserClient();
      const user = await getCurrentFirebaseUser();
      if (!user) throw new Error("Sign in again before uploading.");
      const path = `${user.uid}/documents/${crypto.randomUUID()}.pdf`;
      const { error } = await supabase.storage.from("portfolio-media").upload(path, file, { cacheControl: "3600", contentType: file.type, upsert: false });
      if (error) throw error;
      onUploaded(supabase.storage.from("portfolio-media").getPublicUrl(path).data.publicUrl);
      setNotice("CV uploaded. Save your profile to publish the updated file.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Upload failed. Try again."); }
    finally { setBusy(false); }
  }
  return <div className="media-upload"><input ref={input} className="visually-hidden" type="file" accept="application/pdf" onChange={upload} /><button type="button" className="button button--light cms-upload" disabled={busy} onClick={() => input.current?.click()}>{busy ? <LoaderCircle size={15} className="spin" /> : <FileUp size={15} />}{busy ? "Uploading…" : "Upload CV PDF"}</button><span className="upload-status" role="status">{notice}</span></div>;
}
