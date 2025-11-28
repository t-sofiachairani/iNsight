// src/config/supabase.js
/**
 * Supabase REST API Client Configuration
 * Using REST API to bypass IPv6 connection issues
 */

import dotenv from "dotenv";

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

/**
 * Make request to Supabase REST API
 */
export async function supabaseRequest(table, options = {}) {
  const {
    method = "GET",
    select = "*",
    filter = "",
    body = null,
    limit = null,
  } = options;

  let url = `${SUPABASE_URL}/rest/v1/${table}`;

  // Add query parameters
  const params = new URLSearchParams();
  if (select && method === "GET") params.append("select", select);
  if (filter) url += `?${filter}`;
  if (limit) params.append("limit", limit);

  if (params.toString() && !filter) {
    url += `?${params.toString()}`;
  }

  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
  };

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Supabase API error: ${response.status} - ${error}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Supabase request failed:", error.message);
    throw error;
  }
}

/**
 * Execute custom SQL query via Supabase RPC
 */
export async function supabaseQuery(sql, params = []) {
  // For complex queries, use Supabase RPC functions
  // This is a simplified version - actual implementation would need RPC functions defined in Supabase
  console.warn("Complex SQL queries require RPC functions in Supabase");
  throw new Error("Use supabaseRequest for simple queries");
}

export default {
  request: supabaseRequest,
  query: supabaseQuery,
};
