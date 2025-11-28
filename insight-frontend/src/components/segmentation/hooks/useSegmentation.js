// src/components/segmentation/hooks/useSegmentation.js
import { useState, useEffect } from "react";
import axios from "../../../libs/axios";

export const useSegmentation = () => {
  const [segments, setSegments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedSegment, setSelectedSegment] = useState(null);

  const [loadingSegments, setLoadingSegments] = useState(false);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const [error, setError] = useState(null);

  const fetchSegments = async () => {
    try {
      setLoadingSegments(true);
      const res = await axios.get("/api/segments");
      setSegments(res.data?.data || []);
      setError(null);
    } catch (err) {
      console.error("fetchSegments error:", err);
      setError("Failed to load segments");
    } finally {
      setLoadingSegments(false);
    }
  };

  const fetchCustomers = async (segmentId) => {
    try {
      setLoadingCustomers(true);
      const encoded = encodeURIComponent(segmentId);
      const res = await axios.get(
        `/api/segments/${encoded}/customers?page=1&pageSize=50`
      );
      setCustomers(res.data?.data || []);
      setError(null);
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

  const selectSegment = async (segmentId) => {
    setSelectedSegment(segmentId);
    setError(null);
    setCustomers([]);

    if (segmentId) {
      await fetchCustomers(segmentId);
    }
  };

  return {
    segments,
    customers,
    selectedSegment,
    selectSegment,
    loadingSegments,
    loadingCustomers,
    error,
  };
};
