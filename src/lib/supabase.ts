import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Job = {
  id: string;
  title: string;
  category: string;
  salary: string;
  location_area: string;
  location_address: string;
  start_time: string;
  headcount: number;
  description: string;
  contractor_name: string;
  phone: string;
  status: string;
  hidden: boolean;
  contractor_full_name: string;
  team_name: string | null;
  site_address: string;
  cccd: string | null;
  commitment: boolean;
  created_at: string;
};

export type JobInsert = Omit<Job, 'id' | 'created_at'>;
