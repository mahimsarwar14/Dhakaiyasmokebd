export const fetchPublicBootstrap = async (): Promise<PublicBootstrapResponse> => {
  const [configRes, prodRes, revRes, coupRes] = await Promise.all([
    supabase.from('storefront_config').select('data').eq('id', 'main').maybeSingle(),
    supabase.from('products').select('data'),
    supabase.from('reviews').select('data'),
    supabase.from('coupons').select('data')
  ]);

  const layoutConfig = (configRes.data?.data as SiteLayoutConfig) || null;
  const products = (prodRes.data || [])
    .filter((r) => r?.data)
    .map((r) => normalizeProduct(r.data as Product));
  const reviews = (revRes.data || []).filter((r) => r?.data).map((r) => r.data as CustomerReview);
  const coupons = (coupRes.data || []).filter((r) => r?.data).map((r) => r.data as Coupon);

  const hasCloudData =
    !!layoutConfig || products.length > 0 || reviews.length > 0 || coupons.length > 0;

  const result: PublicBootstrapResponse = {
    hasCloudData,
    layoutConfig,
    products,
    reviews,
    coupons
  };

  try {
    sessionStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage quota errors if legacy base64 images are still large
  }

  return result;
};

export const saveProductCloud = async (
  product: Product,
  _token: string
): Promise<{ ok: boolean }> => {
  const withHostedImages = await migrateProductImagesToStorage(product);
  const normalized = normalizeProduct(withHostedImages);
  const { error } = await supabase.from('products').upsert({
    id: normalized.id,
    data: normalized,
    updated_at: new Date().toISOString()
  });
  if (error) throw new Error(error.message);
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}
  return { ok: true };
};
