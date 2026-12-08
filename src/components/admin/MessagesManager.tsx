"use client";

import React, { useState } from "react";
import { Mail, CheckCircle2 } from "lucide-react";
import { formatHindiDateTime } from "@/lib/utils";

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  is_read: number;
  created_at: string;
}

export function MessagesManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);

  const toggleRead = async (msg: ContactMessage) => {
    const next = msg.is_read === 1 ? false : true;
    const res = await fetch("/api/admin/messages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: msg.id, is_read: next }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: next ? 1 : 0 } : m))
      );
    }
  };

  if (messages.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-slate-500 text-sm">
        अभी तक कोई पाठक संदेश प्राप्त नहीं हुआ है।
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`bg-white border rounded-lg p-5 ${
            msg.is_read === 0 ? "border-l-4 border-l-[#C8102E] border-slate-200" : "border-slate-200"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C8102E]" />
                <span className="font-extrabold text-[#0B192C]">{msg.name}</span>
                {msg.is_read === 0 && (
                  <span className="px-2 py-0.5 rounded bg-red-100 text-[#C8102E] text-[10px] font-bold">
                    नया
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-1 space-x-3">
                {msg.email && <span>{msg.email}</span>}
                {msg.phone && <span>फ़ोन: {msg.phone}</span>}
                <span>{formatHindiDateTime(msg.created_at)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleRead(msg)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 text-xs font-bold hover:bg-slate-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{msg.is_read === 1 ? "अपठित चिह्नित करें" : "पठित चिह्नित करें"}</span>
            </button>
          </div>

          {msg.subject && (
            <div className="mt-3 text-sm font-bold text-[#0B192C]">
              विषय: {msg.subject}
            </div>
          )}
          <p className="mt-2 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
            {msg.message}
          </p>
        </div>
      ))}
    </div>
  );
}
