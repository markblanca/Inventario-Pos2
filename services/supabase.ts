
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tkmmkbjnvbstrddkfadm.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRrbW1rYmpudmJzdHJkZGtmYWRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1ODk2MTgsImV4cCI6MjA4NjE2NTYxOH0.xprPwv2213ohrG-miexyjtUpt8hV0-n7yIBstg5ODWk';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const syncData = {
  getProducts: async (syncId: string) => {
    const { data } = await supabase.from('products').select('*').eq('sync_id', syncId);
    return data || [];
  },
  upsertProduct: async (product: any, syncId: string) => {
    await supabase.from('products').upsert({ ...product, sync_id: syncId });
  },
  getServices: async (syncId: string) => {
    const { data } = await supabase.from('services').select('*').eq('sync_id', syncId);
    return data || [];
  },
  upsertService: async (service: any, syncId: string) => {
    await supabase.from('services').upsert({ ...service, sync_id: syncId });
  },
  getSales: async (syncId: string) => {
    const { data } = await supabase.from('sales').select('*').eq('sync_id', syncId);
    return data || [];
  },
  insertSale: async (sale: any, syncId: string) => {
    await supabase.from('sales').insert({ ...sale, sync_id: syncId });
  },
  getCashCloses: async (syncId: string) => {
    const { data } = await supabase.from('cash_closes').select('*').eq('sync_id', syncId);
    return data || [];
  },
  upsertCashClose: async (close: any, syncId: string) => {
    await supabase.from('cash_closes').upsert({ ...close, sync_id: syncId });
  }
};
