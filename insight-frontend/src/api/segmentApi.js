import axios from '../libs/axios';

export async function fetchSegments() {
  const response = await axios.get('/segments');
  return response.data;
}

export async function fetchSegmentCustomers(segmentId) {
  const response = await axios.get(`/segments/${segmentId}/customers`);
  return response.data;
}
