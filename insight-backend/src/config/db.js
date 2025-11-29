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

  // Build query parameters
  if (options.select) url.searchParams.append('select', options.select);
  if (options.filter) url.searchParams.append(options.filter.split('=')[0], options.filter.split('=')[1]);
  if (options.order) url.searchParams.append('order', options.order);
  if (options.limit) url.searchParams.append('limit', options.limit);
  if (options.offset) url.searchParams.append('offset', options.offset);

  const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
  };

  try {
    const response = await fetch(url.toString(), {
      method: options.method || 'GET',
      headers,
      ...(options.body && { body: JSON.stringify(options.body) }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Supabase error: ${error.message || response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`❌ Supabase request failed (${table}):`, error.message);
    throw error;
  }
}

export default { supabaseRequest };