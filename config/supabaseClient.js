
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || '<YOUR_SUPABASE_URL>';
const SUPABASE_KEY = process.env.SUPABASE_KEY || '<YOUR_SUPABASE_KEY>';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  persistSession: false,
  autoRefreshToken: false
});

// Retry wrapper for reliability
async function withRetry(fn, retries = 3) {
  let lastError;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      await new Promise(res => setTimeout(res, 500 * (i + 1)));
    }
  }
  throw lastError;
}

module.exports = { supabase, withRetry };

