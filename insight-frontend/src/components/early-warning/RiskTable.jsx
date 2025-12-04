import React, { useState } from 'react';
import { Settings, CheckCircle, Loader2, Send, Mail } from 'lucide-react';
import { earlyWarningApi } from '../../api/earlyWarningApi';

const RiskTable = ({ data, autoEmailEnabled }) => {
  const [sendingId, setSendingId] = useState(null);

  const getSegmentBadgeColor = (segment) => {
    switch (segment) {
      case 'Sleeping Regulars': return 'bg-orange-100 text-orange-700';
      case 'Price-Sensitive One-Timers': return 'bg-red-100 text-red-700';
      case 'At Risk': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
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
      alert(`Email intervensi berhasil dikirim ke ${customer.name}`);
    } catch (error) {
      console.error(error);
      alert('Gagal mengirim email.');
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          High Risk Customers
          <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full">{data.length}</span>
        </h3>
        <button className="flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-blue-600 transition p-2 hover:bg-slate-50 rounded-lg">
          <Settings className="w-4 h-4" /> Configure Thresholds
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4">Customer Profile</th>
              <th className="px-6 py-4">Risk Segment</th>
              <th className="px-6 py-4">Risk Probability</th>
              <th className="px-6 py-4">Last Active</th>
              <th className="px-6 py-4">AI Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.length > 0 ? (
              data.map((user) => (
                <tr key={user.customer_id} className="hover:bg-slate-50/80 transition duration-150">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800 text-sm">{user.name}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3" />
                      {user.email}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wide ${getSegmentBadgeColor(user.segment_name)}`}>
                      {user.segment_name}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full w-24 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${user.risk_score > 80 ? 'bg-red-500' : 'bg-orange-400'}`} 
                          style={{ width: `${user.risk_score}%` }}
                        ></div>
                      </div>
                      <span className={`text-sm font-bold ${user.risk_score > 80 ? 'text-red-600' : 'text-orange-500'}`}>
                        {user.risk_score}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {formatDate(user.rfm_details?.last_purchase)}
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {user.rfm_details?.recency} hari lalu
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {autoEmailEnabled ? (
                      <span className="flex items-center gap-2 text-emerald-600 text-xs font-bold bg-emerald-50 px-3 py-1.5 rounded-lg w-fit">
                        <CheckCircle className="w-4 h-4" /> Queued
                      </span>
                    ) : (
                      <button 
                        onClick={() => handleSendEmail(user)}
                        disabled={sendingId === user.customer_id}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs rounded-xl hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 font-semibold transition disabled:opacity-50 shadow-sm"
                      >
                        {sendingId === user.customer_id ? <Loader2 className="w-3 h-3 animate-spin"/> : <Send className="w-3 h-3"/>}
                        {sendingId === user.customer_id ? 'Sending...' : 'Review & Send'}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-12 text-center text-slate-500">
                  <div className="flex flex-col items-center">
                    <CheckCircle className="w-12 h-12 text-slate-200 mb-2" />
                    <p>Tidak ada customer berisiko tinggi saat ini.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RiskTable;
