export const SITE_URL = "https://xovaar.com";
export const SITE_NAME = "Xovaar";
export const SITE_TAGLINE = "Wear your identity, Define your style.";
export const SHARE_IMAGE_PATH = "/favicon.png";
export const FAVICON_ICO_PATH = "/favicon.ico";

/**
 * Primary brand keywords ("Xovaar", "Xovar"), phonetic/misspelling variations,
 * Bangla transliterations & search terms, and category/intent keywords.
 */
export const BRAND_ALTERNATE_NAMES = [
  "Xovar",
  "Xobar",
  "Jobar",
  "Jovar",
  "Jovaar",
  "Zovaar",
  "Zovar",
  "Xovaar Fashion",
  "Xovar Fashion",
  "জোভার",
  "জোবার",
  "জোয়ার",
  "ক্সোভার",
  "জোভার ফ্যাশন",
];

export const CORE_SEO_KEYWORDS = [
  // Primary brand keywords
  "Xovaar",
  "Xovar",
  "Xovaar Bangladesh",
  "Xovar Bangladesh",
  "Xovaar fashion",
  "Xovar fashion",
  "Xovaar clothing",
  "Xovaar online shop",
  // Phonetic & common spelling variations
  "Xobar",
  "Jobar",
  "Jovar",
  "Jovaar",
  "Zovaar",
  "Zovar",
  "Jobar fashion",
  "Jovar fashion",
  "Jovaar Bangladesh",
  "Xobar clothing",
  // Bangla brand & fashion keywords
  "জোভার",
  "জোবার",
  "জোয়ার",
  "ক্সোভার",
  "জোভার ফ্যাশন",
  "জোভার বাংলাদেশ",
  "জোবার ক্লথিং",
  "টি-শার্ট",
  "ড্রপ শোল্ডার টি-শার্ট",
  "ওভারসাইজড টি-শার্ট",
  "হুডি",
  "সোয়েটশার্ট",
  "স্ট্রিটওয়্যার বাংলাদেশ",
  "ছেলেদের টি-শার্ট",
  "মেয়েদের টি-শার্ট",
  // Category & commercial intent keywords
  "drop-shoulder t-shirt Bangladesh",
  "oversized tee Dhaka",
  "heavyweight hoodie Bangladesh",
  "thermal sweatshirt",
  "streetwear Bangladesh",
  "contemporary fashion Bangladesh",
  "premium t-shirt online BD",
  "Wear your identity Define your style",
];

export interface SeoProductInput {
  id?: string;
  slug?: string | null;
  title?: string | null;
  description?: string | null;
  price?: number | null;
  originalPrice?: number | null;
  category?: string | { name?: string | null; slug?: string | null } | null;
  subCategory?: string | null;
  inStock?: boolean | null;
  sku?: string | null;
  imageUrl?: string | null;
  images?: string[] | null;
}

const stripHtml = (value: string): string =>
  value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export function getCategoryName(category: SeoProductInput["category"]): string {
  if (!category) return "Streetwear";
  if (typeof category === "string") return category;
  return category.name || "Streetwear";
}

export function buildProductSeo(product: SeoProductInput | null, idOrSlug: string) {
  const title = product?.title?.trim();
  const categoryName = getCategoryName(product?.category);
  const subCategory = product?.subCategory?.trim() || "";
  const canonicalSegment = product?.slug || idOrSlug;
  const canonicalUrl = `${SITE_URL}/product/${canonicalSegment}`;

  const seoTitle = title
    ? `${title} | ${SITE_NAME}`
    : `Product Details | ${SITE_NAME}`;

  const rawDescription = product?.description ? stripHtml(product.description) : "";
  const trimmedDesc =
    rawDescription.length > 120
      ? `${rawDescription.slice(0, 117).trim()}...`
      : rawDescription;

  const pricePart =
    typeof product?.price === "number" && product.price > 0
      ? `Price ৳${product.price.toLocaleString("en-US")}. `
      : "";

  const seoDescription = title
    ? `${title}${subCategory ? ` (${subCategory})` : ""} by ${SITE_NAME} (Xovar). ${pricePart}${
        trimmedDesc ? `${trimmedDesc} ` : ""
      }${SITE_TAGLINE}`.trim()
    : `Shop contemporary ${categoryName.toLowerCase()} at ${SITE_NAME} (Xovar). ${SITE_TAGLINE}`;

  const productKeywords = Array.from(
    new Set(
      [
        ...(title
          ? [
              title,
              `${title} ${SITE_NAME}`,
              `${title} Xovar`,
              `${title} Bangladesh`,
              `${title} price in Bangladesh`,
            ]
          : []),
        ...(subCategory ? [subCategory, `${subCategory} ${SITE_NAME}`] : []),
        categoryName,
        ...CORE_SEO_KEYWORDS.slice(0, 22),
      ].filter(Boolean)
    )
  );

  return {
    seoTitle,
    seoDescription,
    canonicalUrl,
    productKeywords,
    shareImage: SHARE_IMAGE_PATH,
    categoryName,
    subCategory,
  };
}

export interface SeoBlogInput {
  id?: string;
  slug?: string | null;
  title?: string | null;
  shortDescription?: string | null;
  content?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  tags?: string[] | null;
  coverImage?: string | null;
  authorName?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export function buildBlogSeo(blog: SeoBlogInput | null, slug: string) {
  const rawTitle = blog?.metaTitle?.trim() || blog?.title?.trim() || "Journal & Blog";
  const seoTitle = rawTitle.toLowerCase().includes("xovaar")
    ? rawTitle
    : `${rawTitle} | ${SITE_NAME}`;

  const rawDesc =
    blog?.metaDescription?.trim() ||
    blog?.shortDescription?.trim() ||
    (blog?.content ? stripHtml(blog.content) : "");

  const trimmedDesc =
    rawDesc.length > 155 ? `${rawDesc.slice(0, 152).trim()}...` : rawDesc;

  const seoDescription = trimmedDesc
    ? `${trimmedDesc} — ${SITE_NAME} (Xovar).`
    : `Read ${rawTitle} on ${SITE_NAME} (Xovar) Blog. ${SITE_TAGLINE}`;

  const canonicalUrl = `${SITE_URL}/blogs/${blog?.slug || slug}`;
  const blogKeywords = Array.from(
    new Set(
      [
        ...(blog?.title
          ? [
              blog.title,
              `${blog.title} ${SITE_NAME}`,
              `${blog.title} Xovar`,
              `${blog.title} Bangladesh`,
            ]
          : []),
        ...(Array.isArray(blog?.tags) ? blog.tags : []),
        ...CORE_SEO_KEYWORDS.slice(0, 18),
      ].filter(Boolean)
    )
  );

  return {
    rawTitle,
    seoTitle,
    seoDescription,
    canonicalUrl,
    blogKeywords,
    shareImage: SHARE_IMAGE_PATH,
  };
}
