(() => {
  const SUPABASE_URL = 'https://gcwkvugefcixtebkohxm.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_-R-yDpEnD3JL11w0zNQGtA_sChOZ61c';
  const BUCKET = 'yba-portfolio';

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    window.YBA_SUPABASE = null;
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  window.YBA_SUPABASE = {
    url: SUPABASE_URL,
    bucket: BUCKET,
    client,
    async fetchPublishedPortfolio(featuredOnly = false) {
      let query = client
        .from('yba_portfolio_items')
        .select('id, title, category, subtitle, image_url, is_featured_home, is_published, sort_order, created_at')
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (featuredOnly) {
        query = query.eq('is_featured_home', true);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  };
})();
