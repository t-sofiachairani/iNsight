const BASE_URL = "http://localhost:4000/api";

export async function fetchSegments() {
  const res = await fetch(`${BASE_URL}/segments`);
  if (!res.ok) throw new Error("Failed to fetch segments");
  return res.json();
}

export async function fetchSegmentCustomers(segmentId) {
  const res = await fetch(`${BASE_URL}/segments/${segmentId}/customers`);
  if (!res.ok) throw new Error("Failed to fetch segment customers");
  return res.json();
}
