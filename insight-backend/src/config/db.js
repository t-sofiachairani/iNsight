// src/config/db.js
// Supabase REST API Configuration
import dotenv from 'dotenv';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_KEY');
}

/**
 * Supabase REST API request handler
 */
export async function supabaseRequest(table, options = {}) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  const method = options.method || 'GET';

  if (method !== 'POST') {
    if (options.select) url.searchParams.append('select', options.select);
    if (options.order) url.searchParams.append('order', options.order);
    if (options.limit) url.searchParams.append('limit', options.limit);
    if (options.offset) url.searchParams.append('offset', options.offset);

    // Add filter parameters
    Object.keys(options).forEach((key) => {
      if (!['method', 'body', 'select', 'order', 'limit', 'offset', 'returnCount'].includes(key)) {
        url.searchParams.append(key, options[key]);
      }
    });
  }

  const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
  };

  if (options.returnCount) {
    headers['Prefer'] = 'count=exact';
  } else if (method === 'POST' || method === 'PATCH') {
    headers['Prefer'] = 'return=representation';
  }

  try {
    const fetchOptions = { method, headers };
    if (options.body) fetchOptions.body = JSON.stringify(options.body);

    const response = await fetch(url.toString(), fetchOptions);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Supabase error: ${response.status} - ${text}`);
    }

    // Jika method GET dan minta count, return object { data, count }
    if (method === 'GET' && options.returnCount) {
      const data = await response.json();
      // Supabase mengembalikan total count di header 'content-range' format: 0-19/100
      const contentRange = response.headers.get('content-range');
      let count = 0;
      if (contentRange) {
        const parts = contentRange.split('/');
        count = parts[1] === '*' ? data.length : parseInt(parts[1], 10);
      }
      return { data, count };
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error(`Supabase request failed (${table}):`, error.message);
    throw error;
  }
}

export default { supabaseRequest };
