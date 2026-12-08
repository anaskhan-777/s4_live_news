"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";

export function DemoClearButton({ totalDemo }: { totalDemo: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (totalDemo === 0) return null;

  const handleClear = async () => {
    if (
      !window.confirm(
        "क्या आप वाकई सभी डेमो समाचार, डेमो ब्रेकिंग न्यूज़ और डेमो वीडियो हटाना चाहते हैं? (आपके द्वारा बनाए गए वास्तविक समाचार सुरक्षित रहेंगे।)"
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/demo-clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope: "all" }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClear}
      disabled={loading}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-amber-900 hover:bg-[#C8102E] text-white text-xs font-bold transition-colors disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Trash2 className="w-3.5 h-3.5" />
      )}
      <span>सभी डेमो सामग्री हटाएं ({totalDemo})</span>
    </button>
  );
}
