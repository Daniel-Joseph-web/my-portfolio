"use client";
import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getCurrentFirebaseUser } from "@/lib/firebase/client";
export function ProjectGalleryUpload({ urls, onChange }: { urls: string[]; onChange: (urls: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null); const [busy, setBusy] = useState(false); const [status, setStatus] = useState("");
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []); event.currentTarget.value = ""; if (!files.length) return;
    const valid = files.every((file) => ["image/jpeg","image/png","image/webp","image/avif"].includes(file.type) && file.size <= 5 * 1024 * 1024);
    if (!valid) { setStatus("Use JPG, PNG, WebP or AVIF images up to 5 MB each."); return; }
    setBusy(true); setStatus("");
    try {
      const supabase = createSupabaseBrowserClient(); const user = await getCurrentFirebaseUser();
      if (!user) throw new Error("Sign in again before uploading.");
      const uploaded: string[] = [];
      for (const file of files) { const ext = file.type.split("/")[1]?.replace("jpeg","jpg") || "jpg"; const path = `${user.uid}/projects/${crypto.randomUUID()}.${ext}`; const { error } = await supabase.storage.from("portfolio-media").upload(path,file,{cacheControl:"31536000",contentType:file.type,upsert:false}); if (error) throw error; uploaded.push(supabase.storage.from("portfolio-media").getPublicUrl(path).data.publicUrl); }
      onChange([...urls,...uploaded]); setStatus(`${uploaded.length} image${uploaded.length===1?"":"s"} uploaded. Save the project to keep them.`);
    } catch(error) { setStatus(error instanceof Error ? error.message : "Upload failed. Try again."); }
    finally { setBusy(false); }
  }
  return <div className="media-upload"><input ref={input} className="visually-hidden" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} /><button type="button" className="button button--light cms-upload" disabled={busy} onClick={() => input.current?.click()}>{busy?<LoaderCircle size={15} className="spin"/>:<ImagePlus size={15}/>} {busy?"Uploading…":"Upload multiple images"}</button><span className="upload-status" role="status">{status}</span>{urls.length>0&&<ul className="entry-media-list">{urls.map((url)=><li key={url}><a href={url} target="_blank" rel="noreferrer">{url.split("/").pop()}</a><button type="button" aria-label="Remove image" onClick={()=>onChange(urls.filter((item)=>item!==url))}><X size={13}/></button></li>)}</ul>}</div>;
}
