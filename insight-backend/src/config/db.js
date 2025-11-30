// src/config/db.js
// Supabase REST API Configuration
import dotenv from 'dotenv';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_KEY in environment variables');
}

console.log('✓ Supabase configured:', SUPABASE_URL);

/**
 * Supabase REST API request handler
 */
export async function supabaseRequest(table, options = {}) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  const method = options.method || 'GET';

  // Build query parameters (only for GET/PATCH/DELETE)
  if (method !== 'POST') {
    if (options.select) url.searchParams.append('select', options.select);
    if (options.order) url.searchParams.append('order', options.order);
    if (options.limit) url.searchParams.append('limit', options.limit);
    if (options.offset) url.searchParams.append('offset', options.offset);

    // Add filter parameters
    Object.keys(options).forEach((key) => {
      if (!['method', 'body', 'select', 'order', 'limit', 'offset'].includes(key)) {
        url.searchParams.append(key, options[key]);
      }
    });
  }

  const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
  };

  // For POST and PATCH, add Prefer header to return data
  if (method === 'POST' || method === 'PATCH') {
    headers['Prefer'] = 'return=representation';
  }

  try {
    const fetchOptions = {
      method,
      headers,
    };

    if (options.body) {
      fetchOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(url.toString(), fetchOptions);

    if (!response.ok) {
      let error;
      try {
        error = await response.json();
      } catch (e) {
        error = { message: response.statusText };
      }
      throw new Error(`Supabase error: ${error.message || response.statusText}`);
    }

    // Handle empty responses (e.g., DELETE)
    const text = await response.text();
    if (!text) return null;

    const data = JSON.parse(text);
    return data;
  } catch (error) {
    console.error(`❌ Supabase request failed (${table}):`, error.message);
    throw error;
  }
}

export default { supabaseRequest };