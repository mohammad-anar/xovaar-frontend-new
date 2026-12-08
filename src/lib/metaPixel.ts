export const getFallbackPixelId = (): string =>
  process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: (...args: any[]) => void;
  }
}

export function trackPixelEvent(
  eventName: string,
  params?: Record<string, any>,
  options?: { eventID?: string }
) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  if (options?.eventID) {
    window.fbq("track", eventName, params || {}, { eventID: options.eventID });
  } else if (params) {
    window.fbq("track", eventName, params);
  } else {
    window.fbq("track", eventName);
  }
}

export interface PixelPurchasePayload {
  orderId: string;
  value: number;
  currency?: string;
  contentIds: string[];
  contentNames?: string[];
  numItems: number;
  contents?: Array<{ id: string; quantity: number; item_price: number }>;
}

export function trackPixelPurchase(payload: PixelPurchasePayload) {
  trackPixelEvent(
    "Purchase",
    {
      value: payload.value,
      currency: payload.currency || "BDT",
      content_type: "product",
      content_ids: payload.contentIds,
      content_name: payload.contentNames?.join(", "),
      num_items: payload.numItems,
      contents: payload.contents,
      order_id: payload.orderId,
    },
    { eventID: payload.orderId }
  );
}

export function trackPixelInitiateCheckout(payload: {
  value: number;
  numItems: number;
  contentIds: string[];
}) {
  trackPixelEvent("InitiateCheckout", {
    value: payload.value,
    currency: "BDT",
    content_type: "product",
    content_ids: payload.contentIds,
    num_items: payload.numItems,
  });
}

export function trackPixelAddToCart(payload: {
  id: string;
  title: string;
  price: number;
  quantity?: number;
}) {
  trackPixelEvent("AddToCart", {
    content_ids: [payload.id],
    content_name: payload.title,
    content_type: "product",
    value: payload.price * (payload.quantity || 1),
    currency: "BDT",
  });
}
