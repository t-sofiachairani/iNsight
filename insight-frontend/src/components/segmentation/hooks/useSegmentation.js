// src/components/segmentation/hooks/useSegmentation.js
import { useState, useEffect } from "react";
import axios from "../../../libs/axios";

export const useSegmentation = () => {
  const [segments, setSegments] = useState([]);
  const [customers, setCustomers] = useState([]);
  // ⬇️ ini menyimpan NAMA segmen (misal: "Rising Stars")
  const [selectedSegment, setSelectedSegment] = useState(null);

  const [loadingSegments, setLoadingSegments] = useState(true); // Start with loading
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const [error, setError] = useState(null);

  // --- GET SEMUA SEGMENT CARD ---
  const fetchSegments = async () => {
    try {
      setLoadingSegments(true);
      const res = await axios.get("/segments");
      setSegments(res.data?.data || []);
      setError(null);
    } catch (err) {
      console.error("fetchSegments error:", err);
      setError("Failed to load segments");
    } finally {
      setLoadingSegments(false);
    }
  };

  // --- GET CUSTOMER PER SEGMENT ---
  const fetchCustomers = async (segmentName) => {
    try {
      setLoadingCustomers(true);
      setError(null);

      const encoded = encodeURIComponent(segmentName);

      const res = await axios.get(`/segments/${encoded}/customers`);

      setCustomers(res.data?.data || []);
    } catch (err) {
      console.error("fetchCustomers error:", err);
      setError("Failed to load customers");
      setCustomers([]);
    } finally {
      setLoadingCustomers(false);
    }
  };

  useEffect(() => {
    fetchSegments();
  }, []);

  // dipanggil ketika user klik salah satu card segment
  const selectSegment = async (segmentName) => {
    setSelectedSegment(segmentName); // simpan NAMA segmen
    setError(null);
    setCustomers([]);

    if (segmentName) {
      await fetchCustomers(segmentName); // kirim NAMA ke backend
    }
  };

  return {
    segments,
    customers,
    selectedSegment,   // isinya string nama segmen
    selectSegment,
    loadingSegments,
    loadingCustomers,
    error,
  };
};
