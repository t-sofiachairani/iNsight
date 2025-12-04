import React from 'react';
import { AlertTriangle } from 'lucide-react';

const StatHeader = ({ autoEmailEnabled, toggleAutoEmail }) => {
  return (
    <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-3xl p-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center shadow-lg shadow-red-200 gap-6">
      <div>
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-white" />
          Early Warning System
        </h2>
        <p className="text-white/90 max-w-xl text-sm leading-relaxed">
          Monitoring segmen <span className="font-bold bg-white/20 px-2 py-0.5 rounded">Sleeping Regulars</span> dan <span className="font-bold bg-white/20 px-2 py-0.5 rounded">Price-Sensitive One-Timers</span> secara real-time berdasarkan probabilitas churn (RFM Analysis).
        </p>
      </div>
      
      <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20 min-w-[280px]">
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium text-sm">Automated Email Intervention</span>
          <button 
            onClick={toggleAutoEmail}
            className={`relative w-12 h-6 rounded-full p-1 transition-colors duration-300 ${autoEmailEnabled ? 'bg-emerald-400' : 'bg-slate-600'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${autoEmailEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
        </div>
        <p className="text-[11px] text-white/70 mt-2">
          {autoEmailEnabled 
            ? "System is sending emails automatically based on risk score." 
            : "Automation paused. Manual approval required per customer."}
        </p>
      </div>
    </div>
  );
};

export default StatHeader;
