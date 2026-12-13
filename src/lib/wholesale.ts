import type {
  AccessCode,
  CartItem,
  Product,
  SalesChannel,
  WholesaleSettings,
  WholesaleTerms,
} from "@/lib/types";

/**
 * Demo mode shows helper shortcuts (for example "issue me a code" on the unlock
 * dialog) so the owner can present the whole flow from one screen. Turn this off
 * for production.
 */
export const DEMO_MODE = true;

export const DEFAULT_WHOLESALE_SETTINGS: WholesaleSettings = {
  enabled: true,
  minOrderValue: 10000,
  codeValidityMinutes: 5,
  sessionMinutes: 30,
  singleUse: true,
  screenshotProtection: true,
  showWholesaleBadge: true,
  enquiryWhatsapp: "918650045778",
  enquiryPhone: "+91 86500 45778",
};

export type PriceMode = "retail" | "wholesale";

export function channelOf(product: Product): SalesChannel {
  return product.channel ?? "retail";
}

export function isSoldWholesale(product: Product): boolean {
  return channelOf(product) !== "retail" && Boolean(product.wholesale);
}

export function isSoldRetail(product: Product): boolean {
  return channelOf(product) !== "wholesale";
}

export function channelLabel(channel: SalesChannel): string {
  switch (channel) {
    case "retail":
      return "Retail only";
    case "wholesale":
      return "Wholesale only";
    case "both":
      return "Retail + Wholesale";
  }
}

/**
 * The storefront never receives wholesale terms in retail mode: in retail mode the
 * product is returned without them, with a flag that says wholesale exists.
 */
export function toStorefrontProduct(product: Product, mode: PriceMode): Product | null {
  if (!product.isActive) return null;
  if (mode === "wholesale") {
    if (!isSoldWholesale(product)) return null;
    const terms = product.wholesale as WholesaleTerms;
    return {
      ...product,
      price: terms.price,
      viewMode: "wholesale",
    };
  }
  if (!isSoldRetail(product)) return null;
  const { wholesale, ...rest } = product;
  return {
    ...rest,
    viewMode: "retail",
    wholesaleAvailable: Boolean(wholesale) && channelOf(product) === "both",
  };
}

export interface WholesaleLine {
  packs: number;
  loosePieces: number;
  total: number;
  /** Rate per piece inside full packs. */
  packRate: number;
  /** Rate per piece outside full packs. */
  looseRate: number;
}

export function priceWholesaleLine(terms: WholesaleTerms, quantity: number): WholesaleLine {
  const qty = Math.max(0, Math.floor(quantity));
  const packs = Math.floor(qty / terms.packSize);
  const loosePieces = qty - packs * terms.packSize;
  const packRate = terms.price;
  const looseRate = terms.price + terms.loosePieceSurcharge;
  return {
    packs,
    loosePieces,
    total: packs * terms.packSize * packRate + loosePieces * looseRate,
    packRate,
    looseRate,
  };
}

/** Quantity step for the − / + buttons. */
export function stepFor(terms: WholesaleTerms | undefined, mode: PriceMode): number {
  if (mode !== "wholesale" || !terms) return 1;
  return terms.allowLoose ? 1 : terms.packSize;
}

/** Quantity used by one-tap "add to bag" buttons. */
export function defaultAddQuantity(product: Product): number {
  if (product.viewMode === "wholesale" && product.wholesale) {
    return product.wholesale.packSize;
  }
  return 1;
}

/** Price a stored cart line against the live (raw) product for the active price list. */
export function priceCartItem(
  item: CartItem,
  raw: Product | undefined,
  mode: PriceMode
): CartItem {
  if (!raw) {
    return {
      ...item,
      lineTotal: item.unitPrice * item.quantity,
      blockedReason: "This product is no longer available",
    };
  }

  if (mode === "wholesale") {
    if (!isSoldWholesale(raw) || !raw.wholesale) {
      return {
        ...item,
        unitPrice: raw.price,
        mrp: raw.mrp,
        lineTotal: raw.price * item.quantity,
        blockedReason: "Retail-only item, not sold at wholesale",
      };
    }
    const terms = raw.wholesale;
    const priced = priceWholesaleLine(terms, item.quantity);
    const invalidPackQty = !terms.allowLoose && item.quantity % terms.packSize !== 0;
    return {
      ...item,
      unitPrice: terms.price,
      mrp: raw.mrp,
      lineTotal: priced.total,
      isWholesaleLine: true,
      packSize: terms.packSize,
      allowLoose: terms.allowLoose,
      step: stepFor(terms, "wholesale"),
      blockedReason: invalidPackQty
        ? `Sold in packs of ${terms.packSize} only`
        : undefined,
    };
  }

  if (!isSoldRetail(raw)) {
    return {
      ...item,
      unitPrice: raw.price,
      mrp: raw.mrp,
      lineTotal: raw.price * item.quantity,
      blockedReason: "Wholesale-only item. Enter your access code to buy it",
    };
  }
  return {
    ...item,
    unitPrice: raw.price,
    mrp: raw.mrp,
    lineTotal: raw.price * item.quantity,
    isWholesaleLine: false,
    packSize: undefined,
    allowLoose: undefined,
    step: 1,
    blockedReason: undefined,
  };
}

/* ───────────────────────── access codes ───────────────────────── */

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateCodeString(taken: Set<string>): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    let out = "";
    for (let i = 0; i < 6; i++) {
      out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    if (!taken.has(out)) return out;
  }
  return `${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatCode(code: string): string {
  return code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code;
}

export type CodeStatus = "ACTIVE" | "USED" | "EXPIRED" | "REVOKED";

export function codeStatus(code: AccessCode, now: number = Date.now()): CodeStatus {
  if (code.status === "REVOKED") return "REVOKED";
  if (code.status === "USED") return "USED";
  return new Date(code.expiresAt).getTime() <= now ? "EXPIRED" : "ACTIVE";
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function waLink(phone: string, text: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
