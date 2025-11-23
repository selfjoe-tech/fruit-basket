// app/lib/storage-utils.ts
export function extractObjectPathFromPublicUrl(publicUrl?: string | null): string | null {
  if (!publicUrl) return null;

  try {
    const u = new URL(publicUrl);
    // Example Supabase public url path:
    // /storage/v1/object/public/images/product_images/1762357_xyz.jpg
    // We want the part after '/object/public/images/' -> 'product_images/1762357_xyz.jpg'
    const marker = "/object/public/images/";
    const idx = u.pathname.indexOf(marker);
    if (idx === -1) {
      // fallback: maybe the publicUrl contains encoded path in query or different shape
      // Try to search for "images/" in pathname
      const imagesIdx = u.pathname.indexOf("/images/");
      if (imagesIdx !== -1) {
        return decodeURIComponent(u.pathname.slice(imagesIdx + 1)); // remove leading '/'
      }
      return null;
    }
    const objectPath = decodeURIComponent(u.pathname.slice(idx + marker.length));
    return objectPath || null;
  } catch (err) {
    return null;
  }
}
