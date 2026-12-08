"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Loader2 } from "lucide-react";

export function FetchUpNewsButton({
  redirectToDiscovery = false,
}: {
  redirectToDiscovery?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const handleFetch = async () => {
    setLoading(true);
    setNotice("");
    try {
      const res = await fetch("/api/admin/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        result?: {
          fetchedFeeds: number;
          discoveredCount: number;
          duplicatesSkipped: number;
          failedFeeds: { name: string; error: string }[];
        };
      };
      if (!res.ok) {
        setNotice(data.error || "समाचार लाने में त्रुटि हुई।");
      } else if (data.result) {
        setNotice(
          `${data.result.fetchedFeeds} स्रोतों से ${data.result.discoveredCount} नए यूपी समाचार खोजे गए (डुप्लीकेट छोड़े: ${data.result.duplicatesSkipped}${
            data.result.failedFeeds.length > 0
              ? `, विफल स्रोत: ${data.result.failedFeeds.length}`
              : ""
          })`
        );
        router.refresh();
        if (redirectToDiscovery) {
          router.push("/admin/discovery");
        }
      }
    } catch {
      setNotice("नेटवर्क त्रुटि।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-start sm:items-end gap-1.5">
      <button
        type="button"
        onClick={handleFetch}
        disabled={loading}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#0B192C] hover:bg-[#C8102E] text-white text-sm font-extrabold shadow-xs transition-colors disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>ताज़ा यूपी समाचार ला रहे हैं...</span>
          </>
        ) : (
          <>
            <RefreshCw className="w-4 h-4 text-amber-400" />
            <span>FETCH LATEST UP NEWS</span>
          </>
        )}
      </button>
      {notice && (
        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
          {notice}
        </span>
      )}
    </div>
  );
}
