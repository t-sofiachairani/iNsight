// src/components/segmentation/SegmentList.jsx
import React from "react";
import { ChevronRight } from "lucide-react";

// mapping warna sesuai colors_dict yang kamu kasih
const SEGMENT_COLORS = {
  "Premium Loyalist": "#4F46E5",
  "Rising Stars": "#0EA5E9",
  "Sleeping Regulars": "#F4A261",
  "Price-Sensitive One-Timers": "#EF476F",
};

// optional: fallback deskripsi kalau dari backend kosong
const SEGMENT_TAGLINES = {
  "Premium Loyalist":
    "High Recency, High Frequency, High Monetary. Pelanggan terbaik Anda.",
  "Rising Stars":
    "High Recency, Moderate Frequency. Pelanggan baru dengan potensi tinggi.",
  "Sleeping Regulars":
    "Low Recency, High Frequency. Pelanggan setia yang mulai tidak aktif.",
  "Price-Sensitive One-Timers":
    "Low Frequency, Low Monetary. Hanya membeli saat diskon besar.",
};

export const SegmentList = ({
  segments,
  onSelect,
  selectedSegmentId = null,
}) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-6">
      {/* Header persis screenshot */}
      <h2 className="text-sm font-semibold text-slate-900 mb-4">
        Analyze Segments
      </h2>

      <div className="space-y-3">
        {segments.map((segment) => {
          const color = SEGMENT_COLORS[segment.name] || "#CBD5F5";
          const description =
            segment.description || SEGMENT_TAGLINES[segment.name] || "";

          const isActive = selectedSegmentId === segment.id;

          return (
            <button
              key={segment.id}
              type="button"
              onClick={() => onSelect(segment.id)}
              className={`w-full flex items-center justify-between rounded-2xl px-5 py-4 transition-all text-left
                ${
                  isActive
                    ? "bg-slate-900 text-white shadow-lg"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-900"
                }
              `}
            >
              {/* KIRI: dot warna + nama + deskripsi */}
              <div className="flex items-center gap-4">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      isActive ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {segment.name}
                  </p>
                  {description && (
                    <p
                      className={`text-xs mt-0.5 ${
                        isActive ? "text-slate-200" : "text-slate-500"
                      }`}
                    >
                      {description}
                    </p>
                  )}
                </div>
              </div>

              {/* KANAN: jumlah user + label Users + panah */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p
                    className={`font-semibold ${
                      isActive ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {segment.customerCount != null
                      ? segment.customerCount.toLocaleString("id-ID")
                      : "-"}
                  </p>
                  <p
                    className={`text-[11px] tracking-wide ${
                      isActive ? "text-slate-200" : "text-slate-400"
                    }`}
                  >
                    Users
                  </p>
                </div>
                <ChevronRight
                  className={`w-4 h-4 ${
                    isActive ? "text-slate-200" : "text-slate-300"
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
