import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.xovaar.com/api/v1";

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/shop",
    "/blogs",
    "/about",
    "/faqs",
    "/contact",
    "/terms",
    "/privacy",
    "/cancellation-return",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/shop" ? ("daily" as const) : ("weekly" as const),
    priority: route === "" ? 1.0 : route === "/shop" ? 0.95 : route === "/blogs" ? 0.9 : 0.7,
  }));

  const [productsResult, blogsResult] = await Promise.allSettled([
    fetch(`${apiUrl}/products?limit=200`, { next: { revalidate: 300 } }),
    fetch(`${apiUrl}/blogs?limit=100`, { next: { revalidate: 300 } }),
  ]);

  let productRoutes: MetadataRoute.Sitemap = [];
  if (productsResult.status === "fulfilled" && productsResult.value.ok) {
    try {
      const json = await productsResult.value.json();
      const products = Array.isArray(json?.data) ? json.data : [];
      productRoutes = products
        .filter((p: any) => p?.slug || p?.id)
        .map((p: any) => ({
          url: `${SITE_URL}/product/${p.slug || p.id}`,
          lastModified: p?.updatedAt ? new Date(p.updatedAt) : new Date(),
          changeFrequency: "daily" as const,
          priority: 0.9,
        }));
    } catch {
      // Ignore malformed product payload
    }
  }

  let blogRoutes: MetadataRoute.Sitemap = [];
  if (blogsResult.status === "fulfilled" && blogsResult.value.ok) {
    try {
      const json = await blogsResult.value.json();
      const blogs = Array.isArray(json?.data) ? json.data : [];
      blogRoutes = blogs
        .filter((b: any) => b?.slug)
        .map((b: any) => ({
          url: `${SITE_URL}/blogs/${b.slug}`,
          lastModified: b?.updatedAt ? new Date(b.updatedAt) : new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.75,
        }));
    } catch {
      // Ignore malformed blog payload
    }
  }

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
