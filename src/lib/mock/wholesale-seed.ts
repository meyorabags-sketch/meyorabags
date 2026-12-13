import type {
  AccessCode,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SalesChannel,
  WholesaleTerms,
} from "@/lib/types";
import { priceWholesaleLine } from "@/lib/wholesale";

interface SeedRow {
  channel: SalesChannel;
  wholesale?: WholesaleTerms;
  /** Overrides for products that are mostly sold wholesale. */
  retailPrice?: number;
  retailMrp?: number;
  /** Shared stock is much larger than a retail-only shelf; scale the starting stock. */
  stockMultiplier?: number;
}

const T = (
  price: number,
  packSize: number,
  allowLoose: boolean,
  loosePieceSurcharge: number
): WholesaleTerms => ({ price, packSize, allowLoose, loosePieceSurcharge });

const SEED: Record<string, SeedRow> = {
  xpbWPTJD: { channel: "both", wholesale: T(590, 6, true, 20), stockMultiplier: 12 },
  eAplToKM: { channel: "both", wholesale: T(1190, 4, true, 40), stockMultiplier: 10 },
  nMCZjNfD: { channel: "both", wholesale: T(640, 6, true, 25), stockMultiplier: 12 },
  _sYaZP_u: { channel: "retail" },
  W2tvJYwq: { channel: "retail" },
  qKiesVXP: { channel: "both", wholesale: T(590, 6, true, 20), stockMultiplier: 12 },
  "-zfBT4uW": { channel: "both", wholesale: T(580, 6, false, 0), stockMultiplier: 12 },
  "3plSNhzX": { channel: "both", wholesale: T(560, 12, true, 15), stockMultiplier: 12 },
  YWg6bXXX: { channel: "both", wholesale: T(790, 6, true, 30), stockMultiplier: 12 },
  ELmmFMUR: { channel: "both", wholesale: T(590, 6, true, 20), stockMultiplier: 12 },
  wqyz1HJk: {
    channel: "wholesale",
    wholesale: T(110, 12, true, 15),
    retailPrice: 249,
    retailMrp: 499,
    stockMultiplier: 30,
  },
  eG4fOhmT: {
    channel: "wholesale",
    wholesale: T(60, 24, true, 10),
    retailPrice: 149,
    retailMrp: 299,
    stockMultiplier: 40,
  },
};

export function seedProducts(base: Product[]): Product[] {
  return base.map((p, idx) => {
    const row = SEED[p.id];
    if (!row) return { ...p, channel: "retail", sku: `MB-${String(idx + 1).padStart(3, "0")}` };
    const mult = row.stockMultiplier ?? 1;
    return {
      ...p,
      channel: row.channel,
      wholesale: row.wholesale,
      sku: `MB-${String(idx + 1).padStart(3, "0")}`,
      price: row.retailPrice ?? p.price,
      mrp: row.retailMrp ?? p.mrp,
      colors: p.colors.map((c) => ({ ...c, stock: c.stock * mult })),
    };
  });
}

/* ───────────── access codes (history shown in the admin panel) ───────────── */

export const SEED_ACCESS_CODES: AccessCode[] = [
  {
    id: "code-seed-1",
    code: "H4K9PQ",
    buyerName: "Shree Ganesh Traders, Agra",
    buyerPhone: "9837001122",
    createdAt: "2026-12-09T10:02:00.000Z",
    expiresAt: "2026-12-09T10:07:00.000Z",
    status: "USED",
    usedAt: "2026-12-09T10:03:40.000Z",
  },
  {
    id: "code-seed-2",
    code: "T7M2XD",
    buyerName: "Kapoor Gift Centre, Ludhiana",
    buyerPhone: "9815334455",
    createdAt: "2026-12-10T15:20:00.000Z",
    expiresAt: "2026-12-10T15:25:00.000Z",
    status: "USED",
    usedAt: "2026-12-10T15:21:10.000Z",
  },
  {
    id: "code-seed-3",
    code: "N8R5WC",
    buyerName: "Unknown caller (not issued further)",
    createdAt: "2026-12-11T11:40:00.000Z",
    expiresAt: "2026-12-11T11:45:00.000Z",
    status: "ACTIVE",
  },
  {
    id: "code-seed-4",
    code: "B3Q6ZF",
    buyerName: "Riya Fashion Hub, Jaipur",
    buyerPhone: "9928112233",
    createdAt: "2026-12-11T17:05:00.000Z",
    expiresAt: "2026-12-11T17:10:00.000Z",
    status: "REVOKED",
  },
];

/* ───────────── sample wholesale orders ───────────── */

interface SeedOrderLine {
  productId: string;
  variantIdx: number;
  quantity: number;
}

interface SeedOrderSpec {
  n: number;
  buyer: string;
  contact: string;
  phone: string;
  city: string;
  state: string;
  pincode: string;
  code: string;
  createdAt: string;
  status: OrderStatus;
  lines: SeedOrderLine[];
}

const SPECS: SeedOrderSpec[] = [
  {
    n: 2001,
    buyer: "Shree Ganesh Traders",
    contact: "Mahesh Agarwal",
    phone: "9837001122",
    city: "Agra",
    state: "Uttar Pradesh",
    pincode: "282002",
    code: "H4K9PQ",
    createdAt: "2026-12-09T10:41:00.000Z",
    status: "DELIVERED",
    lines: [
      { productId: "xpbWPTJD", variantIdx: 0, quantity: 24 },
      { productId: "qKiesVXP", variantIdx: 0, quantity: 18 },
      { productId: "wqyz1HJk", variantIdx: 0, quantity: 48 },
    ],
  },
  {
    n: 2002,
    buyer: "Kapoor Gift Centre",
    contact: "Sunil Kapoor",
    phone: "9815334455",
    city: "Ludhiana",
    state: "Punjab",
    pincode: "141001",
    code: "T7M2XD",
    createdAt: "2026-12-10T15:48:00.000Z",
    status: "SHIPPED",
    lines: [
      { productId: "3plSNhzX", variantIdx: 0, quantity: 36 },
      { productId: "eG4fOhmT", variantIdx: 0, quantity: 72 },
      { productId: "YWg6bXXX", variantIdx: 0, quantity: 14 },
    ],
  },
  {
    n: 2003,
    buyer: "Mehta Bag House",
    contact: "Dipti Mehta",
    phone: "9979445566",
    city: "Ahmedabad",
    state: "Gujarat",
    pincode: "380001",
    code: "K2D8VR",
    createdAt: "2026-12-11T12:12:00.000Z",
    status: "PACKING",
    lines: [
      { productId: "nMCZjNfD", variantIdx: 0, quantity: 30 },
      { productId: "-zfBT4uW", variantIdx: 0, quantity: 24 },
    ],
  },
  {
    n: 2004,
    buyer: "Lakshmi Handbags",
    contact: "Ravi Shetty",
    phone: "9886776655",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560053",
    code: "P6W3LS",
    createdAt: "2026-12-12T09:25:00.000Z",
    status: "CONFIRMED",
    lines: [
      { productId: "eAplToKM", variantIdx: 0, quantity: 12 },
      { productId: "ELmmFMUR", variantIdx: 0, quantity: 30 },
    ],
  },
];

export function buildWholesaleOrders(products: Product[]): Order[] {
  const orders: Order[] = [];
  for (const spec of SPECS) {
    const items: OrderItem[] = [];
    for (const [i, line] of spec.lines.entries()) {
      const product = products.find((p) => p.id === line.productId);
      if (!product?.wholesale) continue;
      const variant = product.colors[line.variantIdx] ?? product.colors[0];
      const priced = priceWholesaleLine(product.wholesale, line.quantity);
      items.push({
        id: `oi-${spec.n}-${i}`,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        colorId: variant.id,
        colorName: variant.colorName,
        colorHex: variant.colorHex,
        imageUrl: variant.images[0] ?? "/images/story/atelier.jpg",
        quantity: line.quantity,
        unitPrice: product.wholesale.price,
        mrp: product.mrp,
        lineTotal: priced.total,
        packSize: product.wholesale.packSize,
      });
    }
    const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
    const history = [
      { status: "PENDING" as OrderStatus, label: "Wholesale order placed", timestamp: spec.createdAt },
      { status: "CONFIRMED" as OrderStatus, label: "Prepaid payment verified", timestamp: spec.createdAt },
    ];
    orders.push({
      id: `ord-${spec.n}`,
      orderNumber: `MYR-W-${spec.n}`,
      invoiceNumber: `INV-MYR-W-${spec.n}`,
      customerName: spec.contact,
      customerEmail: `${spec.buyer.toLowerCase().replace(/[^a-z]+/g, ".")}@example.in`,
      customerPhone: spec.phone,
      shippingAddress: {
        fullName: spec.buyer,
        phone: spec.phone,
        line1: `${spec.buyer}, Main Market`,
        city: spec.city,
        state: spec.state,
        pincode: spec.pincode,
      },
      status: spec.status,
      paymentStatus: "PAID",
      paymentMethod: "RAZORPAY_PREPAID",
      paymentReference: `pay_MYRW${spec.n}`,
      subtotal,
      discountAmount: 0,
      shippingFee: 0,
      totalAmount: subtotal,
      items,
      createdAt: spec.createdAt,
      updatedAt: spec.createdAt,
      statusHistory: history,
      channel: "wholesale",
      wholesaleBuyer: spec.buyer,
      accessCode: spec.code,
    });
  }
  return orders;
}

/* ───────────── sample retail orders ───────────── */

const RETAIL_SPECS: Array<{
  n: number;
  name: string;
  phone: string;
  city: string;
  state: string;
  pincode: string;
  createdAt: string;
  status: OrderStatus;
  cod?: boolean;
  lines: SeedOrderLine[];
}> = [
  { n: 1101, name: "Priya Nair", phone: "9847012345", city: "Kochi", state: "Kerala", pincode: "682001", createdAt: "2026-12-08T11:10:00.000Z", status: "DELIVERED", lines: [{ productId: "YWg6bXXX", variantIdx: 0, quantity: 1 }] },
  { n: 1102, name: "Aarti Singh", phone: "9935011223", city: "Lucknow", state: "Uttar Pradesh", pincode: "226001", createdAt: "2026-12-09T16:30:00.000Z", status: "DELIVERED", lines: [{ productId: "xpbWPTJD", variantIdx: 0, quantity: 2 }] },
  { n: 1103, name: "Neha Joshi", phone: "9822334455", city: "Pune", state: "Maharashtra", pincode: "411001", createdAt: "2026-12-10T09:05:00.000Z", status: "SHIPPED", lines: [{ productId: "W2tvJYwq", variantIdx: 0, quantity: 1 }, { productId: "ELmmFMUR", variantIdx: 0, quantity: 1 }] },
  { n: 1104, name: "Simran Kaur", phone: "9876543210", city: "Chandigarh", state: "Chandigarh", pincode: "160017", createdAt: "2026-12-11T19:45:00.000Z", status: "PACKING", cod: true, lines: [{ productId: "_sYaZP_u", variantIdx: 0, quantity: 1 }] },
  { n: 1105, name: "Kavya Reddy", phone: "9966778899", city: "Hyderabad", state: "Telangana", pincode: "500001", createdAt: "2026-12-12T08:20:00.000Z", status: "CONFIRMED", lines: [{ productId: "eAplToKM", variantIdx: 0, quantity: 1 }, { productId: "qKiesVXP", variantIdx: 0, quantity: 2 }] },
];

export function buildRetailOrders(products: Product[]): Order[] {
  return RETAIL_SPECS.map((spec) => {
    const items: OrderItem[] = spec.lines.flatMap((line, i) => {
      const product = products.find((p) => p.id === line.productId);
      if (!product) return [];
      const variant = product.colors[line.variantIdx] ?? product.colors[0];
      return [
        {
          id: `oi-${spec.n}-${i}`,
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          colorId: variant.id,
          colorName: variant.colorName,
          colorHex: variant.colorHex,
          imageUrl: variant.images[0] ?? "/images/story/atelier.jpg",
          quantity: line.quantity,
          unitPrice: product.price,
          mrp: product.mrp,
          lineTotal: product.price * line.quantity,
        },
      ];
    });
    const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
    const codFee = spec.cod ? 100 : 0;
    return {
      id: `ord-${spec.n}`,
      orderNumber: `MYR-2026-${spec.n}`,
      invoiceNumber: `INV-MYR-${spec.n}`,
      customerName: spec.name,
      customerEmail: `${spec.name.toLowerCase().replace(/\s+/g, ".")}@example.in`,
      customerPhone: spec.phone,
      shippingAddress: {
        fullName: spec.name,
        phone: spec.phone,
        line1: "Flat 12, Garden Apartments",
        city: spec.city,
        state: spec.state,
        pincode: spec.pincode,
      },
      status: spec.status,
      paymentStatus: spec.cod ? "PENDING" : "PAID",
      paymentMethod: spec.cod ? "COD" : "RAZORPAY_PREPAID",
      subtotal,
      discountAmount: 0,
      shippingFee: 0,
      codFee,
      totalAmount: subtotal + codFee,
      items,
      createdAt: spec.createdAt,
      updatedAt: spec.createdAt,
      statusHistory: [{ status: "PENDING", label: "Order placed", timestamp: spec.createdAt }],
      channel: "retail",
    } satisfies Order;
  });
}
