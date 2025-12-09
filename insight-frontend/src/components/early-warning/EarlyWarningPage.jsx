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
    autoEmailLoading,
    autoEmailResult,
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
      {/* Auto Email Result Notification */}
      {autoEmailResult && autoEmailResult.data?.results && (
        <div className="p-4 rounded-lg border bg-blue-50 border-blue-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 mt-0.5 text-blue-600" />
            <div className="flex-1">
              <p className="font-medium mb-1 text-blue-800">{autoEmailResult.message}</p>
              <div className="text-sm mt-3 space-y-2">
                {autoEmailResult.data.results.map((result, idx) => (
                  <div key={idx} className={`flex items-start justify-between p-3 rounded-lg border ${
                    result.status === 'success' ? 'bg-green-50 border-green-200' :
                    result.status === 'skipped' ? 'bg-yellow-50 border-yellow-200' :
                    'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-medium ${
                          result.status === 'success' ? 'text-green-900' :
                          result.status === 'skipped' ? 'text-yellow-900' :
                          'text-red-900'
                        }`}>{result.segment}</span>
                        {result.status === 'success' && (
                          <span className="text-xs px-2 py-0.5 bg-green-200 text-green-800 rounded-full">
                            Success
                          </span>
                        )}
                        {result.status === 'skipped' && (
                          <span className="text-xs px-2 py-0.5 bg-yellow-200 text-yellow-800 rounded-full">
                            Skipped
                          </span>
                        )}
                        {result.status === 'failed' && (
                          <span className="text-xs px-2 py-0.5 bg-red-200 text-red-800 rounded-full">
                            Failed
                          </span>
                        )}
                      </div>
                      {result.template && (
                        <span className="text-xs text-gray-600 mt-1 block">Template: {result.template}</span>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <span className={`text-sm font-medium block ${
                        result.status === 'success' ? 'text-green-700' :
                        result.status === 'skipped' ? 'text-yellow-700' :
                        'text-red-700'
                      }`}>
                        {result.status === 'success' 
                          ? `${result.customersSent} emails sent` 
                          : result.status === 'skipped'
                            ? result.message || result.error
                            : result.error}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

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
        autoEmailLoading={autoEmailLoading}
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
