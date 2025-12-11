// src/components/segmentation/SegmentDetail.jsx
import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Mail,
  Phone,
  Clock,
  ShoppingBag,
  Wallet,
  Sparkles,
  Target,
  Lightbulb,
  Download,
} from "lucide-react";
import axios from "../../libs/axios";

import * as htmlToImage from "html-to-image";
import jsPDF from "jspdf";

const formatCurrency = (value) => {
  if (value == null) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
};

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatRecencyLabel = (days) => {
  if (days == null) return "-";

  // Logic:
  // 1-30 days: "X hari lalu"
  // 31-365 days: "X bulan Y hari lalu" (skip jika 0)
  // >365 days: "X tahun Y bulan Z hari lalu" (skip jika 0)

  if (days <= 30) {
    return `${days} hari lalu`;
  }

  if (days < 365) {
    const months = Math.floor(days / 30);
    const remainingDays = days % 30;
    const parts = [];
    if (months > 0) parts.push(`${months} bulan`);
    if (remainingDays > 0) parts.push(`${remainingDays} hari`);
    return `${parts.join(' ')} lalu`;
  }

  // > 365
  const years = Math.floor(days / 365);
  const remainingAfterYear = days % 365;
  const months = Math.floor(remainingAfterYear / 30);
  const finalDays = remainingAfterYear % 30;

  const parts = [];
  if (years > 0) parts.push(`${years} tahun`);
  if (months > 0) parts.push(`${months} bulan`);
  if (finalDays > 0) parts.push(`${finalDays} hari`);
  return `${parts.join(' ')} lalu`;
};

export const SegmentDetail = ({ segment, customers, loading, onBack }) => {
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [persona, setPersona] = useState(null);
  const [strategy, setStrategy] = useState(null);
  const [loadingPersona, setLoadingPersona] = useState(false);
  const [loadingStrategy, setLoadingStrategy] = useState(false);
  const [aiError, setAiError] = useState(null);

  // Container yang akan di-screenshot
  const exportRef = useRef(null);

  useEffect(() => {
    setPage(1);
    setPersona(null);
    setStrategy(null);
    setAiError(null);
  }, [segment?.id]);

  const totalRows = customers?.length || 0;

  const pagedCustomers = useMemo(() => {
    if (!customers || customers.length === 0) return [];
    const start = (page - 1) * pageSize;
    return customers.slice(start, start + pageSize);
  }, [customers, page]);

  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const startRow = totalRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRow = Math.min(page * pageSize, totalRows);

  const avgRecency = segment?.avgRecency ?? null;
  const avgFrequency = segment?.avgFrequency ?? null;
  const avgMonetary = segment?.avgMonetary ?? null;

  const segmentIdForAI = segment?.id;

  const handleGeneratePersona = async () => {
    if (!segmentIdForAI) return;
    setLoadingPersona(true);
    setAiError(null);
    try {
      const res = await axios.post("/ai/segment/persona", {
        segmentId: segmentIdForAI,
      });
      setPersona(res.data?.data || null);
    } catch (err) {
      console.error("AI Persona error:", err);
      setAiError("Gagal generate AI Persona. Coba lagi nanti.");
    } finally {
      setLoadingPersona(false);
    }
  };

  const handleGenerateStrategy = async () => {
    if (!segmentIdForAI) return;
    setLoadingStrategy(true);
    setAiError(null);
    try {
      const res = await axios.post("/ai/segment/strategy", {
        segmentId: segmentIdForAI,
      });
      setStrategy(res.data?.data || null);
    } catch (err) {
      console.error("AI Strategy error:", err);
      setAiError("Gagal generate AI Strategy. Coba lagi nanti.");
    } finally {
      setLoadingStrategy(false);
    }
  };

  const exportPNG = async () => {
    if (!exportRef.current) return;

    try {
      const dataUrl = await htmlToImage.toPng(exportRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });

      const img = new Image();
      img.src = dataUrl;

      img.onload = () => {
        const marginPx = 40; // ~1 cm
        const canvas = document.createElement("canvas");
        canvas.width = img.width + marginPx * 2;
        canvas.height = img.height + marginPx * 2;

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, marginPx, marginPx);

        const finalUrl = canvas.toDataURL("image/png");

        const link = document.createElement("a");
        link.download = `${segmentIdForAI || "segment"}-ai-report.png`;
        link.href = finalUrl;
        link.click();
      };
    } catch (err) {
      console.error("Export PNG error:", err);
      alert("Gagal meng-export PNG. Coba lagi nanti.");
    }
  };

  /**
   * Export PDF A4 dengan margin 10 mm (1 cm) kiri/kanan (dan atas/bawah jika muat).
   */
  const exportPDF = async () => {
    if (!exportRef.current) return;

    try {
      const dataUrl = await htmlToImage.toPng(exportRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });

      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const marginMm = 10; // 1 cm

      // Hitung ukuran gambar supaya masuk ke area konten (pdfWidth - 2*margin)
      let renderWidth = pdfWidth - marginMm * 2;
      let renderHeight = (imgProps.height * renderWidth) / imgProps.width;

      const maxHeight = pdfHeight - marginMm * 2;
      if (renderHeight > maxHeight) {
        renderHeight = maxHeight;
        renderWidth = (imgProps.width * renderHeight) / imgProps.height;
      }

      // Center di halaman, tetap menjaga minimal margin 1 cm
      const x = (pdfWidth - renderWidth) / 2;
      const y = (pdfHeight - renderHeight) / 2;

      pdf.addImage(dataUrl, "PNG", x, y, renderWidth, renderHeight);
      pdf.save(`${segmentIdForAI || "segment"}-ai-report.pdf`);
    } catch (err) {
      console.error("Export PDF error:", err);
      alert("Gagal meng-export PDF. Coba lagi nanti.");
    }
  };

  const ChipList = ({ title, items }) => {
    if (!items || items.length === 0) return null;
    return (
      <div className="space-y-1">
        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
          {title}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    // UI tetap: tidak ada padding khusus buat margin dokumen
    <div className="space-y-6">
      {/* HEADER + BACK */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {segment?.name || "-"}
          </h2>
          <p className="text-xs text-slate-500">
            RFM Segment Analysis &amp; Customer List
          </p>
        </div>

      </div>

      {/* METRIC CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-slate-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center">
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
              Avg. Recency
            </span>
            <span className="text-[16px] font-bold text-slate-900">
              {avgRecency != null ? `${avgRecency} hari` : "-"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
              Avg. Frequency
            </span>
            <span className="text-[16px] font-bold text-slate-900">
              {avgFrequency != null ? `${avgFrequency} orders` : "-"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center">
            <Wallet className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
              Avg. Monetary
            </span>
            <span className="text-[16px] font-bold text-slate-900">
              {avgMonetary != null ? formatCurrency(avgMonetary) : "-"}
            </span>
          </div>
        </div>
      </section>

      {/* AI ERROR BAR */}
      {aiError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-[11px] text-amber-800">
          {aiError}
        </div>
      )}

      {/* EXPORT BAR + AI CARDS (PERSONA ATAS, STRATEGY BAWAH) */}
      <section className="space-y-3">
        {(persona || strategy) && (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={exportPNG}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"
            >
              <Download className="w-3 h-3" />
              PNG
            </button>
            <button
              type="button"
              onClick={exportPDF}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"
            >
              <Download className="w-3 h-3" />
              PDF
            </button>
          </div>
        )}

        {/* Bagian yang di-capture untuk export */}
        <div ref={exportRef} className="space-y-6">
          {/* AI PERSONA (atas) */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-amber-500 uppercase tracking-wide flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Persona
                </p>
                <h3 className="text-sm font-semibold text-slate-900 mt-1">
                  Persona Pelanggan Data-Driven
                </h3>
              </div>
              <span className="inline-flex items-center rounded-full bg-slate-50 px-3 py-1 text-[10px] font-medium text-slate-500">
                Berdasarkan perilaku segmen
              </span>
            </div>

            {persona ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {persona.personaName}
                  </p>
                  {persona.tagline && (
                    <p className="text-[11px] text-slate-500 mt-0.5 italic">
                      {persona.tagline}
                    </p>
                  )}
                  {persona.description && (
                    <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                      {persona.description}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Array.isArray(persona.behaviorTraits) &&
                    persona.behaviorTraits.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                          <Target className="w-3 h-3" /> Perilaku Utama
                        </p>
                        <ul className="mt-1 space-y-1.5">
                          {persona.behaviorTraits.map((b, idx) => (
                            <li
                              key={idx}
                              className="text-[11px] text-slate-600 leading-snug"
                            >
                              • {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  <div className="space-y-3">
                    {Array.isArray(persona.motivations) &&
                      persona.motivations.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                            Motivasi
                          </p>
                          <ul className="mt-1 space-y-1.5">
                            {persona.motivations.map((m, idx) => (
                              <li
                                key={idx}
                                className="text-[11px] text-slate-600 leading-snug"
                              >
                                • {m}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {Array.isArray(persona.painPoints) &&
                      persona.painPoints.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                            Pain Points
                          </p>
                          <ul className="mt-1 space-y-1.5">
                            {persona.painPoints.map((p, idx) => (
                              <li
                                key={idx}
                                className="text-[11px] text-slate-600 leading-snug"
                              >
                                • {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                </div>

                {persona.dataSignals && (
                  <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ChipList
                      title="Kota Dominan"
                      items={persona.dataSignals.dominantCities}
                    />
                    <ChipList
                      title="Brand Favorit"
                      items={persona.dataSignals.topBrands}
                    />
                    <ChipList
                      title="Preferensi Storage"
                      items={persona.dataSignals.topStorage}
                    />
                    <ChipList
                      title="Warna Populer"
                      items={persona.dataSignals.topColors}
                    />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Generate persona berbasis data untuk segmen ini: gaya hidup,
                pola belanja, preferensi iPhone (brand, storage, warna), dan
                motivasi utama mereka.
              </p>
            )}

            <div className="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleGeneratePersona}
                disabled={loadingPersona || !segmentIdForAI}
                className={`inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-medium transition
                  ${
                    loadingPersona || !segmentIdForAI
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }
                `}
              >
                {loadingPersona ? "Generating…" : "Generate with AI"}
              </button>
            </div>
          </div>

          {/* AI STRATEGY (bawah) */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-indigo-500 uppercase tracking-wide flex items-center gap-1">
                  <Lightbulb className="w-3 h-3" /> AI Strategy
                </p>
                <h3 className="text-sm font-semibold text-slate-900 mt-1">
                  Strategi Bisnis & Campaign
                </h3>
              </div>
              <span className="inline-flex items-center rounded-full bg-slate-50 px-3 py-1 text-[10px] font-medium text-slate-500">
                Rekomendasi berbasis data
              </span>
            </div>

            {strategy ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {strategy.title}
                  </p>
                  {strategy.positioning && (
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      {strategy.positioning}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Array.isArray(strategy.keyMessages) &&
                    strategy.keyMessages.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                          Key Messages
                        </p>
                        <ul className="mt-1 space-y-1.5">
                          {strategy.keyMessages.map((m, idx) => (
                            <li
                              key={idx}
                              className="text-[11px] text-slate-600 leading-snug"
                            >
                              • {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {Array.isArray(strategy.shortTermPlays) &&
                    strategy.shortTermPlays.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                          Short-Term Plays (0–30 hari)
                        </p>
                        <ul className="mt-1 space-y-1.5">
                          {strategy.shortTermPlays.map((s, idx) => (
                            <li
                              key={idx}
                              className="text-[11px] text-slate-600 leading-snug"
                            >
                              • {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Array.isArray(strategy.longTermPlays) &&
                    strategy.longTermPlays.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                          Long-Term Plays
                        </p>
                        <ul className="mt-1 space-y-1.5">
                          {strategy.longTermPlays.map((s, idx) => (
                            <li
                              key={idx}
                              className="text-[11px] text-slate-600 leading-snug"
                            >
                              • {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {Array.isArray(strategy.dataDrivenTriggers) &&
                    strategy.dataDrivenTriggers.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                          Data-Driven Triggers
                        </p>
                        <ul className="mt-1 space-y-1.5">
                          {strategy.dataDrivenTriggers.map((t, idx) => (
                            <li
                              key={idx}
                              className="text-[11px] text-slate-600 leading-snug"
                            >
                              • {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Generate strategi yang bisa langsung diterjemahkan menjadi
                campaign: key messages, promo taktis, serta trigger otomatis
                berbasis purchase cycle & preferensi segmen ini.
              </p>
            )}

            <div className="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleGenerateStrategy}
                disabled={loadingStrategy || !segmentIdForAI}
                className={`inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-medium transition
                  ${
                    loadingStrategy || !segmentIdForAI
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }
                `}
              >
                {loadingStrategy ? "Generating…" : "Generate with AI"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER PROFILE TABLE */}
      <section className="bg-white rounded-3xl border border-slate-100 p-6">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Customer Profile
            </h3>
            <p className="text-[11px] text-slate-500">
              Detailed list of customers in this segment, sorted by value.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-slate-500">
            Loading customers...
          </div>
        ) : totalRows === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            Belum ada customer pada segmen ini.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead>
                  <tr className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide border-b border-slate-100">
                    <th className="py-2 pr-4 text-left">Customer Profile</th>
                    <th className="py-2 px-4 text-left">Contact Info</th>
                    <th className="py-2 px-4 text-left">
                      Last Purchase (Recency)
                    </th>
                    <th className="py-2 px-4 text-left">
                      Total Orders (Frequency)
                    </th>
                    <th className="py-2 pl-4 text-right">
                      Total Spend (Monetary)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pagedCustomers.map((cust, idx) => {
                    const phone =
                      cust.phone ||
                      cust.phoneNumber ||
                      cust.phone_number ||
                      null;

                    const displayName =
                      cust.name || `Customer ${cust.customerId}`;

                    return (
                      <tr
                        key={cust.customerId || idx}
                        className="border-b border-slate-50 hover:bg-slate-50/60"
                      >
                        <td className="py-3 pr-4 align-top">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[11px] font-semibold text-slate-600">
                              {displayName.charAt(0)}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs font-semibold text-slate-900">
                                {displayName}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                ID: {cust.customerId}
                              </span>
                              {(cust.age != null || cust.city) && (
                                <span className="text-[11px] text-slate-500">
                                  {cust.age != null
                                    ? `${cust.age} tahun`
                                    : ""}
                                  {cust.age != null && cust.city ? " • " : ""}
                                  {cust.city || ""}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top">
                          <div className="flex flex-col gap-1 text-[11px] text-slate-600">
                            {cust.email && (
                              <div className="flex items-center gap-2">
                                <Mail className="w-3 h-3 text-slate-400" />
                                <span className="truncate max-w-[180px]">
                                  {cust.email}
                                </span>
                              </div>
                            )}
                            {phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-3 h-3 text-slate-400" />
                                <span>{phone}</span>
                              </div>
                            )}
                            {!cust.email && !phone && (
                              <span className="text-slate-400">-</span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top">
                          <div className="flex items-center gap-2 text-[11px] text-slate-600">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <div className="flex flex-col">
                              <span>{formatDate(cust.lastPurchaseDate)}</span>
                              <span className="text-slate-500">
                                {formatRecencyLabel(cust.recency)}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top">
                          <div className="flex items-center gap-2 text-[11px] text-slate-600">
                            <ShoppingBag className="w-3 h-3 text-slate-400" />
                            <span>
                              {cust.frequency != null
                                ? `${cust.frequency} orders`
                                : "-"}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 pl-4 pr-1 text-right align-top">
                          <div className="flex items-center justify-end gap-1 text-[11px] font-semibold text-slate-900">
                            <Wallet className="w-3 h-3 text-slate-400" />
                            <span>{formatCurrency(cust.monetary)}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
              <span>
                Showing {startRow.toLocaleString("id-ID")}–
                {endRow.toLocaleString("id-ID")} of{" "}
                {totalRows.toLocaleString("id-ID")} rows
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className={`px-3 py-1 rounded-full border text-xs ${
                    page === 1
                      ? "border-slate-200 text-slate-300 cursor-not-allowed"
                      : "border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Prev
                </button>
                <span className="text-[11px]">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={page === totalPages}
                  className={`px-3 py-1 rounded-full border text-xs ${
                    page === totalPages
                      ? "border-slate-200 text-slate-300 cursor-not-allowed"
                      : "border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
