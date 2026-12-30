import { useCallback, useEffect, useRef, useState, type ImgHTMLAttributes } from "react";

import { supabase } from "@/integrations/supabase/client";

const BUCKETS: Record<string, string> = { "product-image": "product-images", "site-image": "site-assets" };

/**
 * Admin-only image. Published photos load from the public image route; photos of
 * hidden products, categories or gallery items are not served publicly, so they
 * fall back to a short-lived signed link that only administrators can create.
 */
export function AdminImg({ src, ...props }: Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { src: string }) {
  const [current, setCurrent] = useState(src);
  const tried = useRef(false);
  const ref = useRef<HTMLImageElement>(null);

  const fallback = useCallback(async () => {
    if (tried.current) return;
    tried.current = true;
    const match = /^\/api\/public\/(product-image|site-image)\?path=(.+)$/.exec(src);
    const bucket = match?.[1] ? BUCKETS[match[1]] : undefined;
    const path = match?.[2];
    if (!bucket || !path) return;
    const { data } = await supabase.storage.from(bucket).createSignedUrl(decodeURIComponent(path), 300);
    if (data?.signedUrl) setCurrent(data.signedUrl);
  }, [src]);

  useEffect(() => {
    tried.current = false;
    setCurrent(src);
  }, [src]);

  useEffect(() => {
    // Covers a load failure that happened before the page became interactive.
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) void fallback();
  }, [fallback, current]);

  return <img {...props} ref={ref} src={current} onError={() => void fallback()} />;
}
