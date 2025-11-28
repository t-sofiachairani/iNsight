import React from "react";
import {
  ArrowLeft,
  Clock,
  ShoppingBag,
  Wallet,
  Users,
  Bot,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AICard } from "./AICard";

export const SegmentDetail = ({ segment, customers, onBack }) => {
  const [persona, setPersona] = React.useState(null);
  const [strategy, setStrategy] = React.useState(null);
  const [loadingAI, setLoadingAI] = React.useState(false);

  // --- PAGINATION STATE ---
  const PAGE_SIZE = 10;
  const [page, setPage] = React.useState(1);

  // reset ke halaman 1 kalau pindah segmen
  React.useEffect(() => {
    setPage(1);
  }, [segment?.id, segment?.name]);

  const handleGenerate = async () => {
    setLoadingAI(true);

    // TODO: nanti sambungkan ke backend AI (Gemini / dsb)
    await new Promise((r) => setTimeout(r, 800));

    setPersona({
      title: `${segment.name} Persona`,
      description:
        "Mereka adalah pelanggan yang sangat menghargai kualitas, loyal terhadap brand, dan responsif terhadap penawaran eksklusif.",
    });
    setStrategy({
      title: "Strategi Retensi & Upsell",
      description:
        "Berikan program loyalti bertingkat, early access produk baru, dan komunikasi personal via email / WhatsApp.",
    });

    setLoadingAI(false);
  };

  // total customer se-SATU segmen:
  // 1) pakai agregat dari backend (customerCount / total_customers)
  // 2) fallback ke panjang array customers di front-end
  const totalCustomersSegment =
    segment.customerCount ??
    segment.total_customers ??
    (customers?.length || 0);

  // total row yang sedang dimuat di front-end
  const totalRows = customers?.length || 0;
  const totalPages = totalRows > 0 ? Math.ceil(totalRows / PAGE_SIZE) : 1;
  const startIndex = (page - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalRows);
  const pagedCustomers =
    customers && customers.length > 0
      ? customers.slice(startIndex, endIndex)
      : [];

  const formatRecencyLabel = (recencyValue, explicitLabel) => {
    if (explicitLabel) return explicitLabel;
    if (recencyValue == null) return "-";

    const days = Number(recencyValue);
    if (Number.isNaN(days)) return "-";
    if (days === 0) return "Hari ini";
    if (days === 1) return "1 hari lalu";
    if (days < 7) return `${days} hari lalu`;
    const weeks = Math.round(days / 7);
    if (weeks < 4) return `${weeks} minggu lalu`;
    const months = Math.round(days / 30);
    return `${months} bulan lalu`;
  };

  const formatMonetary = (value) => {
    if (value == null) return "-";
    const num = Number(value);
    if (Number.isNaN(num)) return "-";
    return `Rp ${num.toLocaleString("id-ID")}`;
  };

  const handlePrev = () => {
    if (page > 1) setPage((p) => p - 1);
  };

  const handleNext = () => {
    if (page < totalPages) setPage((p) => p + 1);
  };

  return (
    <section className="space-y-6">
      {/* HEADER DETAIL */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {segment.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              RFM Segment Analysis &amp; Customer List
            </p>
          </div>
        </div>

        {/* Kanan: total customer di segmen */}
        <div className="hidden sm:flex items-center gap-2 bg-slate-100 rounded-2xl px-4 py-2">
          <Users className="w-4 h-4 text-slate-600" />
          <div className="text-right">
            <p className="text-xs text-slate-500">Customers in segment</p>
            <p className="text-sm font-semibold text-slate-900">
              {totalCustomersSegment.toLocaleString("id-ID")}
            </p>
          </div>
        </div>
      </div>

      {/* MINI STATS RFM SEGMENT */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
            <Clock className="w-4 h-4 text-slate-600" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              Avg. Recency
            </p>
            <p className="text-sm font-semibold text-slate-900">
              {segment.avgRecency != null
                ? `${segment.avgRecency} hari`
                : "-"}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-slate-600" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              Avg. Frequency
            </p>
            <p className="text-sm font-semibold text-slate-900">
              {segment.avgFrequency != null ? segment.avgFrequency : "-"} orders
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
            <Wallet className="w-4 h-4 text-slate-600" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              Avg. Monetary
            </p>
            <p className="text-sm font-semibold text-slate-900">
              {segment.avgMonetary != null
                ? `Rp ${Number(segment.avgMonetary).toLocaleString("id-ID")}`
                : "-"}
            </p>
          </div>
        </div>
      </div>

      {/* AI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <AICard
          type="persona"
          loading={loadingAI}
          title={persona?.title}
          description={persona?.description}
          onGenerate={handleGenerate}
        />
        <AICard
          type="strategy"
          loading={loadingAI}
          title={strategy?.title}
          description={strategy?.description}
          onGenerate={handleGenerate}
        />
      </div>

      {/* CUSTOMER TABLE */}
      <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-500" />
          <p className="text-xs font-semibold text-slate-700">
            Customer Profile
          </p>
          <span className="ml-auto text-[11px] text-slate-400">
            Showing{" "}
            {totalRows === 0 ? 0 : startIndex + 1}–
            {endIndex} of {totalRows.toLocaleString("id-ID")} rows
          </span>
        </div>

        {!pagedCustomers || pagedCustomers.length === 0 ? (
          <div className="p-6 text-sm text-slate-500 text-center">
            Belum ada customer pada segmen ini.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3 text-left">Customer Profile</th>
                    <th className="px-6 py-3 text-left">Contact Info</th>
                    <th className="px-6 py-3 text-left">
                      Last Purchase (Recency)
                    </th>
                    <th className="px-6 py-3 text-left">
                      Total Orders (Frequency)
                    </th>
                    <th className="px-6 py-3 text-left">
                      Total Spend (Monetary)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedCustomers.map((c) => {
                    const id = c.id || c.customer_id;
                    const name = c.name || "-";
                    const age = c.age;
                    const email = c.email;
                    const phone = c.phone || c.phone_number;
                    const recencyLabel = formatRecencyLabel(
                      c.recency,
                      c.recencyLabel
                    );
                    const frequency = c.frequency;
                    const monetaryLabel = formatMonetary(c.monetary);

                    return (
                      <tr key={id} className="hover:bg-slate-50">
                        {/* Profile */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-700">
                              {name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {name}
                              </p>
                              {age && (
                                <p className="text-xs text-slate-500">
                                  {age} Years Old
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="px-6 py-4 text-xs text-slate-600">
                          {email && <div>{email}</div>}
                          {phone && <div>{phone}</div>}
                        </td>

                        {/* Recency */}
                        <td className="px-6 py-4 text-xs text-slate-700">
                          <div className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {recencyLabel}
                          </div>
                        </td>

                        {/* Frequency */}
                        <td className="px-6 py-4 text-xs text-slate-700">
                          <div className="inline-flex items-center gap-1">
                            <ShoppingBag className="w-3 h-3 text-slate-400" />
                            {frequency != null ? `${frequency} orders` : "-"}
                          </div>
                        </td>

                        {/* Monetary */}
                        <td className="px-6 py-4 text-xs text-slate-700">
                          <div className="inline-flex items-center gap-1">
                            <Wallet className="w-3 h-3 text-slate-400" />
                            {monetaryLabel}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* PAGINATION FOOTER */}
            <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="inline-flex items-center gap-1">
                <button
                  onClick={handlePrev}
                  disabled={page === 1}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs ${
                    page === 1
                      ? "border-slate-200 text-slate-300 cursor-not-allowed"
                      : "border-slate-300 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <ChevronLeft className="w-3 h-3" />
                  Prev
                </button>
                <button
                  onClick={handleNext}
                  disabled={page === totalPages}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs ${
                    page === totalPages
                      ? "border-slate-200 text-slate-300 cursor-not-allowed"
                      : "border-slate-300 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Next
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
