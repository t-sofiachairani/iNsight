import React from 'react';
import { useEarlyWarning } from './hooks/useEarlyWarning';
import StatHeader from './StatHeader';
import RiskTable from './RiskTable';
import { Loader2, AlertTriangle } from 'lucide-react';

const EarlyWarningPage = () => {
  const { 
    data, 
    meta, 
    loading, 
    error, 
    autoEmailEnabled, 
    currentThreshold,
    toggleAutoEmail,
    handlePageChange,
    applyFilter, 
    refreshData 
  } = useEarlyWarning();

  if (loading && data.length === 0) {
    return (
      <div className="flex flex-col h-[60vh] items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <span className="text-slate-500 text-sm font-medium">Analyzing customer risk factors...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-[60vh] items-center justify-center gap-4 text-center">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800">Failed to Load Data</h3>
          <p className="text-slate-500 text-sm max-w-md mx-auto mt-1">{error}</p>
        </div>
        <button 
          onClick={refreshData}
          className="px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">Churn Early Warning System</h1>
          <p className="text-sm text-slate-500">
            Monitor and prevent customer churn automatically using AI-driven RFM analysis.
          </p>
        </div>
      </div>

      <StatHeader 
        autoEmailEnabled={autoEmailEnabled}
        toggleAutoEmail={toggleAutoEmail}
      />

      <RiskTable 
        data={data}
        meta={meta}
        autoEmailEnabled={autoEmailEnabled}
        currentThreshold={currentThreshold}
        onApplyFilter={applyFilter}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default EarlyWarningPage;
