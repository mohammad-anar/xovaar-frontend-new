import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://xovaar.com";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.xovaar.com/api/v1";

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/shop",
    "/blogs",
    "/checkout",
    "/profile",
    "/wishlist",
    "/about",
    "/terms",
    "/privacy",
    "/cancellation-return",
    "/faqs",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : route === "/blogs" ? 0.9 : 0.8,
  }));

  try {
    const res = await fetch(`${apiUrl}/blogs?limit=100`, {
      next: { revalidate: 300 },
    });
    if (res.ok) {
      const json = await res.json();
      const blogs = Array.isArray(json?.data) ? json.data : [];
      const blogRoutes: MetadataRoute.Sitemap = blogs
        .filter((b: any) => b?.slug)
        .map((b: any) => ({
          url: `${baseUrl}/blogs/${b.slug}`,
          lastModified: b?.updatedAt ? new Date(b.updatedAt) : new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.7,
        }));
      return [...staticRoutes, ...blogRoutes];
    }
  } catch {
    // Fallback to static routes if API is unreachable during build
  }

  return staticRoutes;
}
