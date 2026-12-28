"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { ImageUp, LoaderCircle, Upload } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getCurrentFirebaseUser } from "@/lib/firebase/client";

const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export function MediaUpload({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setStatus("Choose a JPG, PNG, WebP or AVIF image under 5 MB.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const supabase = createSupabaseBrowserClient();
      const user = await getCurrentFirebaseUser();
      if (!user) throw new Error("Sign in again to upload an image.");
      const extension = file.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
      const path = `${user.uid}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from("portfolio-media").upload(path, file, {
        cacheControl: "31536000",
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("portfolio-media").getPublicUrl(path);
      onUploaded(data.publicUrl);
      setStatus("Uploaded — remember to save your changes.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "That upload didn’t work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="media-upload">
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleFile} className="visually-hidden" aria-label="Choose an image" />
      <button type="button" className="button button--light cms-upload" disabled={busy} onClick={() => inputRef.current?.click()}>
        {busy ? <LoaderCircle size={15} className="spin" /> : <ImageUp size={15} />}{busy ? "Uploading…" : <><Upload size={13} /> Upload image</>}
      </button>
      <span className="upload-status" role="status">{status}</span>
    </div>
  );
}
