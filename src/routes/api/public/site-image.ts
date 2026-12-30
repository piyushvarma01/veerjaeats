import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/site-image")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const path = new URL(request.url).searchParams.get("path");
        if (!path || path.includes("..") || path.startsWith("/")) {
          return new Response("Invalid image path", { status: 400 });
        }

        const imageUrl = `/api/public/site-image?path=${encodeURIComponent(path)}`;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        // Serve a file only while something publicly visible still points at it.
        const [settings, gallery, slotImg] = await Promise.all([
          supabaseAdmin.from("site_settings").select("id").eq("logo_url", imageUrl).limit(1),
          supabaseAdmin.from("gallery_images").select("id").eq("image_url", imageUrl).eq("is_published", true).limit(1),
          supabaseAdmin.from("site_images").select("slot").eq("image_url", imageUrl).limit(1),
        ]);

        if (!settings.data?.length && !gallery.data?.length && !slotImg.data?.length) {
          return new Response("Image not found", { status: 404 });
        }

        const { data, error } = await supabaseAdmin.storage.from("site-assets").download(path);
        if (error || !data) return new Response("Image not found", { status: 404 });

        return new Response(data, {
          headers: {
            "Content-Type": data.type || "application/octet-stream",
            "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
