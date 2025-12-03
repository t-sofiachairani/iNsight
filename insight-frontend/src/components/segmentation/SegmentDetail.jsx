// src/components/segmentation/SegmentDetail.jsx
import React, { useMemo, useState, useEffect } from "react";
import {
  ArrowLeft,
  Mail,
  Phone,
  Clock,
  ShoppingBag,
  Wallet,
} from "lucide-react";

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
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatRecencyLabel = (days) => {
  if (days == null) return "-";
  if (days >= 365) {
    const years = Math.round(days / 365);
    return `${years} tahun lalu`;
  }
  if (days >= 30) {
    const months = Math.round(days / 30);
    return `${months} bulan lalu`;
  }
  return `${days} hari lalu`;
};

export const SegmentDetail = ({ segment, customers, loading, onBack }) => {
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    // kalau pindah segmen, reset ke page 1
    setPage(1);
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

  return (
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

        <div className="ml-auto flex items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-600">
            <span className="text-[10px] font-semibold tracking-wide uppercase">
              Customers in segment
            </span>
            <span className="font-semibold text-slate-900">
              {segment?.customerCount?.toLocaleString("id-ID") || 0}
            </span>
          </span>
        </div>
      </div>

      {/* METRIC CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* AVG RECENCY */}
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

        {/* AVG FREQUENCY */}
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

        {/* AVG MONETARY */}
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


      {/* AI CARDS */}
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)] gap-6">
        {/* AI Persona */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 flex flex-col gap-3">
          <p className="text-[11px] font-semibold text-amber-500 uppercase tracking-wide">
            ✨ AI Persona
          </p>
          <h3 className="text-sm font-semibold text-slate-900">
            Generate AI Customer Persona
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Generate a storytelling profile for this segment: motivations,
            behavior, and buying triggers you can use for campaigns.
          </p>
          <button className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition">
            ⚡ Generate with AI
          </button>
        </div>

        {/* AI Strategy */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 flex flex-col gap-3">
          <p className="text-[11px] font-semibold text-indigo-500 uppercase tracking-wide">
            ✨ AI Strategy
          </p>
          <h3 className="text-sm font-semibold text-slate-900">
            Generate AI Business Strategy
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Generate practical campaign ideas, retention levers, and upsell
            strategy tailored to this segment&apos;s spending and engagement.
          </p>
          <button className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition">
            ⚡ Generate with AI
          </button>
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
            {/* TABLE */}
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
                        {/* CUSTOMER PROFILE: avatar + name + id + age/city */}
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

                        {/* CONTACT INFO: email + phone */}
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

                        {/* LAST PURCHASE (RECENCY) */}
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

                        {/* TOTAL ORDERS (FREQUENCY) */}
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

                        {/* TOTAL SPEND (MONETARY) */}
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

            {/* PAGINATION FOOTER */}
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