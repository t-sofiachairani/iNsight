import React from 'react';
import { AlertTriangle, Zap, Loader2 } from 'lucide-react';

const StatHeader = ({ autoEmailEnabled, autoEmailLoading, toggleAutoEmail }) => {
  return (
    <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-3xl p-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center shadow-xl shadow-red-900/20 relative overflow-hidden gap-6">
      {/* Abstract Background */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none"></div>
      
      <div className="relative z-10">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <div className="p-2 bg-white/20 backdrop-blur-md rounded-lg">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          Active Monitoring
        </h2>
        <p className="text-white/90 max-w-xl text-sm leading-relaxed">
          Tracking <span className="font-bold bg-white/20 px-2 py-0.5 rounded border border-white/10">Sleeping Regulars</span> and <span className="font-bold bg-white/20 px-2 py-0.5 rounded border border-white/10">Price-Sensitive</span> segments based on real-time churn probability.
        </p>
      </div>
      
      <div className="relative z-10 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 min-w-[280px]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {autoEmailLoading ? (
              <Loader2 className="w-4 h-4 text-yellow-300 animate-spin" />
            ) : (
              <Zap className="w-4 h-4 text-yellow-300" />
            )}
            <span className="font-semibold text-sm">Auto Email Intervention</span>
          </div>
          <button 
            onClick={toggleAutoEmail}
            disabled={autoEmailLoading}
            className={`relative w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${
              autoEmailLoading ? 'opacity-50 cursor-not-allowed' : ''
            } ${autoEmailEnabled ? 'bg-emerald-400' : 'bg-slate-700/50'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${autoEmailEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
          </button>
        </div>
        <p className="text-[10px] text-white/70 mt-3 leading-snug">
          {autoEmailLoading
            ? "Sending emails to at-risk customers..."
            : autoEmailEnabled 
              ? "System automatically sends retention emails for customers exceeding risk threshold." 
              : "Automation disabled. Enable to send emails automatically."}
        </p>
      </div>
    </div>
  );
};

export default StatHeader;
