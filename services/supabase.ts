
// Note: You must set SUPABASE_URL and SUPABASE_ANON_KEY in your environment/IDX settings
// For the demo, we will check if they exist, otherwise fallback to mock behavior
const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://gbgsfblmvmtpyigzknpp.supabase.co');
const SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdiZ3NmYmxtdm10cHlpZ3prbnBwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc0MjQyMTgsImV4cCI6MjA4MzAwMDIxOH0.A72a-9Hhtbd_iUnP4Ta-dMK5IK-TN_CFnxbpPPecaks');

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const supabaseService = {
  async saveAnalysis(userId: string, input: string, result: any) {
    const { data, error } = await supabase
      .from('analyses')
      .insert([
        { 
          user_id: userId, 
          content: input, 
          trust_score: result.trustScore, 
          verdict: result.verdict,
          detected_type: result.detectedType
        }
      ]);
    if (error) console.error('Supabase save error:', error);
    return data;
  },

  async getUserHistory(userId: string) {
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) return [];
    return data;
  }
};
