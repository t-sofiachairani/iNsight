import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle, Loader2, Send, Mail, ChevronLeft, ChevronRight, Filter, X, Calendar, Clock } from 'lucide-react';
import { earlyWarningApi } from '../../api/earlyWarningApi';

const RiskTable = ({
  data,
  meta,
  autoEmailEnabled,
  currentThreshold,
  onApplyFilter,
  onPageChange
}) => {
  const [sendingId, setSendingId] = useState(null);
  const [sentCustomers, setSentCustomers] = useState(new Set()); // Track sent emails

  // State untuk Pop-up Filter
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [localThreshold, setLocalThreshold] = useState(currentThreshold);
  const filterRef = useRef(null);

  // Sinkronisasi local state
  useEffect(() => {
    setLocalThreshold(currentThreshold);
  }, [currentThreshold]);

  // Close popup click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setIsFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- LOGIC INPUT VALIDATION ---

  const handleSliderChange = (e) => {
    setLocalThreshold(parseInt(e.target.value));
  };

  const handleInputChange = (e) => {
    let val = e.target.value;
    val = val.replace(/[^0-9]/g, ''); // Hapus non-digit

    if (val === '') {
      setLocalThreshold(0);
      return;
    }

    let numVal = parseInt(val, 10);
    if (numVal > 99) numVal = 99;
    if (numVal < 0) numVal = 0;

    setLocalThreshold(numVal);
  };

  const handleApplyClick = () => {
    onApplyFilter(localThreshold);
    setIsFilterOpen(false);
  };

  // --- HELPERS ---

  const getSegmentBadgeColor = (segment) => {
    switch (segment) {
      case 'Sleeping Regulars': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Price-Sensitive One-Timers': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getRiskColor = (score) => {
    if (score >= 80) return 'bg-red-500';
    if (score >= 50) return 'bg-orange-500';
    return 'bg-yellow-500';
  };

  const formatLastActive = (days) => {
    if (!days) return '-';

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

  const formatDateString = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  const handleSendEmail = async (customer) => {
    setSendingId(customer.customer_id);
    try {
      await earlyWarningApi.sendIntervention({
        customer_id: customer.customer_id,
        email: customer.email
      });
      alert(`Email sent successfully to ${customer.name}`);
      // Mark customer as sent
      setSentCustomers(prev => new Set(prev).add(customer.customer_id));
    } catch (error) {
      console.error('Failed to send email:', error);
      alert('Failed to send email.');
    } finally {
      setSendingId(null);
    }
  };

  const startRow = (meta.page - 1) * meta.limit + 1;
  const endRow = Math.min(meta.page * meta.limit, meta.total_data);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-visible flex flex-col h-full relative">
      
      {/* --- TABLE HEADER --- */}
      <div className="p-6 border-b border-slate-100 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-t-3xl relative z-20">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          High Risk Customers
        </h3>

        {/* --- FILTER BUTTON & POPUP --- */}
        <div className="relative" ref={filterRef}>
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${isFilterOpen ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <Filter className="w-4 h-4" />
            Filter Risk Score: <span className="font-bold">{currentThreshold}%</span>
          </button>

          {/* POPUP CONTAINER */}
          {isFilterOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-5 z-50 animate-in fade-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-slate-800 text-sm">Filter Risk Score</h4>
                <button onClick={() => setIsFilterOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Controls */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-2 block">Minimum Score:</label>
                  <div className="flex items-center gap-3">
                    {/* SLIDER */}
                    <input 
                      type="range" 
                      min="0" 
                      max="99" 
                      step="1"
                      value={localThreshold}
                      onChange={handleSliderChange}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    
                    {/* INPUT BOX */}
                    <div className="relative">
                      <input 
                        type="text"
                        value={localThreshold}
                        onChange={handleInputChange}
                        className="w-9 px-0.5 py-1 
                                  text-center border border-slate-300 
                                  rounded-lg text-sm font-bold text-slate-1000 
                                  focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                      <span className="absolute right-[-16px] top-1/2 -translate-y-1/2
                                      text-base text-slate-1000 font-bold"> %</span>
                    </div>
                  </div>
                </div>

                {/* Helper Text */}
                <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                  Only show customers with risk score above <span className="font-bold text-slate-800">{localThreshold}%</span>.
                </p>

                {/* Footer Button */}
                <button 
                  onClick={handleApplyClick}
                  className="w-full bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
                >
                  APPLY FILTER
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- TABLE CONTENT --- */}
      <div className="overflow-x-auto min-h-[400px]">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4">Customer Profile</th>
              <th className="px-6 py-4">Risk Segment</th>
              <th className="px-6 py-4">Risk Probability</th>
              <th className="px-6 py-4">Last Activity</th>
              <th className="px-6 py-4 text-right">Intervention Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.length > 0 ? (
              data.map((user) => (
                <tr key={user.customer_id} className="hover:bg-slate-50/80 transition duration-150">
                  {/* Profile */}
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800 text-sm">{user.name}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3" />
                      {user.email}
                    </div>
                  </td>
                  
                  {/* Segment */}
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold border shadow-sm ${getSegmentBadgeColor(user.segment_name)}`}>
                      {user.segment_name}
                    </span>
                  </td>
                  
                  {/* Risk Score */}
                  <td className="px-6 py-4">
                    <div className="w-32">
                      <div className="flex justify-between mb-1">
                        <span className={`text-xs font-bold ${user.risk_score > 80 ? 'text-red-600' : 'text-orange-500'}`}>
                          {Math.min(100, Math.max(0, user.risk_score))}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${getRiskColor(user.risk_score)}`} 
                          style={{ width: `${Math.min(100, Math.max(0, user.risk_score))}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Last Active  */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDateString(user.last_purchase_date)}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-1">
                      <Clock className="w-3 h-3 text-slate-300" />
                      {formatLastActive(user.recency)}
                    </div>
                  </td>
                  
                  {/* Action */}
                  <td className="px-6 py-4 text-right">
                    {autoEmailEnabled ? (
                      <div className="flex items-center justify-end gap-2 text-emerald-600 text-xs font-bold">
                        <CheckCircle className="w-4 h-4" /> Auto Sent
                      </div>
                    ) : sentCustomers.has(user.customer_id) ? (
                      <div className="flex items-center justify-end gap-2 text-emerald-600 text-xs font-bold">
                        <CheckCircle className="w-4 h-4" /> Sent
                      </div>
                    ) : (
                      <button
                        onClick={() => handleSendEmail(user)}
                        disabled={sendingId === user.customer_id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs rounded-lg hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 font-bold transition disabled:opacity-50 shadow-sm ml-auto"
                      >
                        {sendingId === user.customer_id ? <Loader2 className="w-3 h-3 animate-spin"/> : <Send className="w-3 h-3"/>}
                        {sendingId === user.customer_id ? 'Sending...' : 'Send'}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-12 text-center text-slate-500">
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle className="w-10 h-10 text-slate-200" />
                    <p className="text-sm">No customers found with current filters.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- PAGINATION FOOTER --- */}
      <div className="border-t border-slate-100 p-4 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-600 rounded-b-3xl">
        <div>
          Showing <span className="font-bold text-slate-900">{meta.total_data === 0 ? 0 : startRow}</span> – <span className="font-bold text-slate-900">{endRow}</span> of <span className="font-bold text-slate-900">{meta.total_data.toLocaleString()}</span> rows
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => onPageChange(meta.page - 1)}
            disabled={meta.page === 1}
            className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>
          
          <span className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
            Page <span className="font-bold text-slate-900">{meta.page}</span> of <span className="font-bold text-slate-900">{meta.total_pages}</span>
          </span>

          <button 
            onClick={() => onPageChange(meta.page + 1)}
            disabled={meta.page >= meta.total_pages}
            className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};

export default RiskTable;
