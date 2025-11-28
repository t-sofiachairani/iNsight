// src/components/segmentation/SegmentationPage.jsx
import React from "react";
import { SegmentList } from "./SegmentList";
import { SegmentDetail } from "./SegmentDetail";
import { useSegmentation } from "./hooks/useSegmentation";
import { Bot } from "lucide-react";

export const SegmentationPage = () => {
  const {
    segments,
    customers,
    selectedSegment,
    selectSegment,
    loadingSegments,
    loadingCustomers,
    error,
  } = useSegmentation();

  if (loadingSegments) {
    return (
      <div className="p-4 text-sm text-slate-600">
        Loading segments...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-500 text-sm">
        Error: {error}
      </div>
    );
  }

  const selectedSeg = segments.find((s) => s.id === selectedSegment);

  return (
    <div className="space-y-6">
      {/* TITLE PAGE */}
      <section className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-900">
          Customer Segmentation Deep Dive
        </h1>
        <p className="text-sm text-slate-500">
          Analyze customer groups with AI-driven insights.
        </p>
      </section>

      {/* SCREEN 1: LIST + RFM AI CARD */}
      {!selectedSegment && (
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6">
          {/* KIRI: LIST SEGMENT */}
          <SegmentList
            segments={segments}
            onSelect={selectSegment}
            selectedSegmentId={selectedSegment}
          />

          {/* KANAN: OUTER CONTAINER + INNER CARD (seperti screenshot) */}
          <div className="p-6 bg-slate-50 rounded-2xl text-center border border-dashed border-slate-300 self-start">
            <Bot className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 mb-2">RFM Intelligence</h3>
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-[220px] mx-auto">
              Tap on a specific segment (like{" "}
              <span className="font-semibold">“Rising Stars”</span>) to generate
              a detailed AI Persona and Action Plan specific to their habits.
            </p>
          </div>
        </section>
      )}

      {/* SCREEN 2: DETAIL SEGMENT */}
      {selectedSegment && selectedSeg && (
        <SegmentDetail
          segment={selectedSeg}
          customers={customers}
          loading={loadingCustomers}
          onBack={() => selectSegment(null)}
        />
      )}
    </div>
  );
};
