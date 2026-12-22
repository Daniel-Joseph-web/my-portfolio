"use client";
import { Archive, ArchiveRestore, Mail, MailOpen, Trash2 } from "lucide-react";
import { deleteMessage, updateMessage } from "@/app/actions";
export function MessageActions({ id, isRead, isArchived }: { id: string; isRead: boolean; isArchived: boolean }) {
  return <div className="message-actions"><form action={updateMessage}><input type="hidden" name="id" value={id} /><input type="hidden" name="operation" value={isRead ? "unread" : "read"} /><button type="submit">{isRead ? <Mail size={14} /> : <MailOpen size={14} />}{isRead ? "Mark unread" : "Mark read"}</button></form><form action={updateMessage}><input type="hidden" name="id" value={id} /><input type="hidden" name="operation" value={isArchived ? "unarchive" : "archive"} /><button type="submit">{isArchived ? <ArchiveRestore size={14} /> : <Archive size={14} />}{isArchived ? "Move to inbox" : "Archive"}</button></form><form action={deleteMessage} onSubmit={(event) => { if (!window.confirm("Delete this message permanently?")) event.preventDefault(); }}><input type="hidden" name="id" value={id} /><button className="message-delete" type="submit"><Trash2 size={14} />Delete</button></form></div>;
}
