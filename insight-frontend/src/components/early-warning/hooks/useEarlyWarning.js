import { useState, useEffect, useCallback } from 'react';
import { earlyWarningApi } from '../../../api/earlyWarningApi';

export const useEarlyWarning = () => {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total_data: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filter States
  const [page, setPage] = useState(1);
  const [appliedThreshold, setAppliedThreshold] = useState(50); 
  const [autoEmailEnabled, setAutoEmailEnabled] = useState(true);

  // Fetch Data hanya berjalan saat `page` atau `appliedThreshold` berubah
  const fetchRiskData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await earlyWarningApi.getHighRiskCustomers({
        page: page,
        limit: 20,
        threshold: appliedThreshold 
      });
      
      if (response.status === 'success') {
        setData(response.data);
        setMeta(response.meta);
      }
    } catch (err) {
      console.error("Failed to fetch risk data:", err);
      setData([]);
      setError(err.message || "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [page, appliedThreshold]);

  // Initial load & Update saat trigger berubah
  useEffect(() => {
    fetchRiskData();
  }, [fetchRiskData]);

  const toggleAutoEmail = () => {
    setAutoEmailEnabled(prev => !prev);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= meta.total_pages) {
      setPage(newPage);
    }
  };

  const applyFilter = (newThreshold) => {
    setAppliedThreshold(newThreshold);
    setPage(1); 
  };

  return {
    data,
    meta,
    loading,
    error,
    autoEmailEnabled,
    currentThreshold: appliedThreshold, 
    toggleAutoEmail,
    handlePageChange,
    applyFilter, 
    refreshData: fetchRiskData
  };
};
