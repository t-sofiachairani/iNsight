import { useState, useEffect, useCallback } from 'react';
import { earlyWarningApi } from '../../../api/earlyWarningApi';

export const useEarlyWarning = () => {
  const [riskData, setRiskData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoEmailEnabled, setAutoEmailEnabled] = useState(true);

  const fetchRiskData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await earlyWarningApi.getHighRiskCustomers();
      if (response.status === 'success') {
        setRiskData(response.data);
      }
    } catch (err) {
      console.error("Gagal mengambil data risiko:", err);
      // Fallback data for demo if backend is not connected
      setRiskData([]); 
      setError(err.message || "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRiskData();
  }, [fetchRiskData]);

  const toggleAutoEmail = () => {
    setAutoEmailEnabled(prev => !prev);
  };

  return {
    riskData,
    loading,
    error,
    autoEmailEnabled,
    toggleAutoEmail,
    refreshData: fetchRiskData
  };
};
