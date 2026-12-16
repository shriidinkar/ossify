/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://sljffeshoadkdlfikflh.supabase.co';
const supabaseKey = (import.meta as any).env?.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_o4j-3dgN6ldbM_YpBFlFmg_0OV0doVt';

export const supabase = createClient(supabaseUrl, supabaseKey);
