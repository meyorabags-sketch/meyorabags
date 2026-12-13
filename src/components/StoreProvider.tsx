"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MEYORA_BANNERS,
  MEYORA_CATEGORIES,
  MEYORA_DEMO_CUSTOMER,
  MEYORA_PRODUCTS,
  MEYORA_REVIEWS,
  MEYORA_SAMPLE_ORDERS,
  MEYORA_SETTINGS,
} from "@/lib/mock/data";
import {
  SEED_ACCESS_CODES,
  buildRetailOrders,
  buildWholesaleOrders,
  seedProducts,
} from "@/lib/mock/wholesale-seed";
import {
  codeStatus,
  generateCodeString,
  isSoldRetail,
  isSoldWholesale,
  normalizeCode,
  priceCartItem,
  toStorefrontProduct,
  type PriceMode,
} from "@/lib/wholesale";
import type {
  AccessCode,
  Address,
  AdminUser,
  CartItem,
  Category,
  CustomerProfile,
  HeroBanner,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductReview,
  SiteSettings,
  WholesaleSession,
} from "@/lib/types";

const STORAGE_KEY = "meyora_bags_state_v3";

const SEEDED_PRODUCTS = seedProducts(MEYORA_PRODUCTS);

interface PersistedState {
  products: Product[];
  categories: Category[];
  banners: HeroBanner[];
  reviews: ProductReview[];
  settings: SiteSettings;
  orders: Order[];
  cart: CartItem[];
  giftWrap: boolean;
  giftMessage: string;
  favourites: string[];
  customer: CustomerProfile | null;
  adminUser: AdminUser | null;
  accessCodes: AccessCode[];
  wholesaleSession: WholesaleSession | null;
}

const DEFAULT_STATE: PersistedState = {
  products: SEEDED_PRODUCTS,
  categories: MEYORA_CATEGORIES,
  banners: MEYORA_BANNERS,
  reviews: MEYORA_REVIEWS,
  settings: MEYORA_SETTINGS,
  orders: [
    ...buildWholesaleOrders(SEEDED_PRODUCTS),
    ...buildRetailOrders(SEEDED_PRODUCTS),
    ...MEYORA_SAMPLE_ORDERS,
  ],
  cart: [],
  giftWrap: false,
  giftMessage: "",
  favourites: ["eAplToKM", "xpbWPTJD"],
  customer: MEYORA_DEMO_CUSTOMER,
  adminUser: null,
  accessCodes: SEED_ACCESS_CODES,
  wholesaleSession: null,
};

function modeOf(state: PersistedState): PriceMode {
  const session = state.wholesaleSession;
  if (
    session &&
    state.settings.wholesale.enabled &&
    new Date(session.expiresAt).getTime() > Date.now()
  ) {
    return "wholesale";
  }
  return "retail";
}

function mergePersisted(
  prev: PersistedState,
  parsed: Partial<PersistedState>
): PersistedState {
  const session = parsed.wholesaleSession ?? null;
  const live = session && new Date(session.expiresAt).getTime() > Date.now();
  return {
    ...prev,
    ...parsed,
    settings: {
      ...MEYORA_SETTINGS,
      ...(parsed.settings ?? {}),
      wholesale: {
        ...MEYORA_SETTINGS.wholesale,
        ...(parsed.settings?.wholesale ?? {}),
      },
    },
    wholesaleSession: live ? session : null,
  };
}

function priceCart(state: PersistedState): CartItem[] {
  const mode = modeOf(state);
  return state.cart.map((item) => {
    const raw = state.products.find((p) => p.id === item.productId);
    const variant = raw?.colors.find((c) => c.id === item.colorId);
    const priced = priceCartItem(item, raw, mode);
    const stock = variant?.stock ?? item.maxStock;
    const pack = priced.isWholesaleLine && !priced.allowLoose ? priced.packSize ?? 1 : 1;
    return { ...priced, maxStock: Math.floor(stock / pack) * pack };
  });
}

function returnStock(products: Product[], order: Order): Product[] {
  return products.map((p) => {
    const lines = order.items.filter((it) => it.productId === p.id);
    if (lines.length === 0) return p;
    return {
      ...p,
      colors: p.colors.map((c) => {
        const qty = lines
          .filter((it) => it.colorId === c.id)
          .reduce((sum, it) => sum + it.quantity, 0);
        return qty > 0 ? { ...c, stock: c.stock + qty } : c;
      }),
    };
  });
}

interface PlaceOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: Omit<Address, "id" | "isDefault" | "label"> & { label?: string };
  paymentMethod: PaymentMethod;
  giftWrap?: boolean;
  giftMessage?: string;
  simulateFailure?: boolean;
}

interface CartSummary {
  isWholesale: boolean;
  subtotal: number;
  minOrderValue: number;
  moqMet: boolean;
  shortfall: number;
  blockedCount: number;
  canCheckout: boolean;
}

interface StoreContextValue {
  hydrated: boolean;
  /** Storefront view: only what the current price list may show, priced for it. */
  products: Product[];
  /** Raw catalogue with both price lists. Admin screens only. */
  allProducts: Product[];
  accessCodes: AccessCode[];
  wholesaleSession: WholesaleSession | null;
  isWholesale: boolean;
  isUnlockOpen: boolean;
  setIsUnlockOpen: (open: boolean) => void;
  cartSummary: CartSummary;
  generateAccessCode: (input: { buyerName: string; buyerPhone?: string }) => AccessCode;
  revokeAccessCode: (id: string) => void;
  redeemAccessCode: (raw: string) => { ok: boolean; error?: string };
  endWholesaleSession: () => void;
  categories: Category[];
  banners: HeroBanner[];
  reviews: ProductReview[];
  settings: SiteSettings;
  orders: Order[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  giftWrap: boolean;
  setGiftWrap: (val: boolean) => void;
  giftMessage: string;
  setGiftMessage: (val: string) => void;
  favourites: string[];
  customer: CustomerProfile | null;
  adminUser: AdminUser | null;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  addToCart: (
    product: Product,
    colorId: string,
    quantity?: number,
    openDrawer?: boolean
  ) => boolean;
  updateCartQuantity: (productId: string, colorId: string, delta: number) => void;
  removeFromCart: (productId: string, colorId: string) => void;
  clearCart: () => void;
  toggleFavourite: (productId: string, productName?: string) => void;
  isFavourite: (productId: string) => boolean;
  loginDemoCustomer: () => void;
  loginWithEmail: (email: string, name?: string) => void;
  signupCustomer: (input: { name: string; email: string; phone: string }) => void;
  logoutCustomer: () => void;
  saveAddress: (addr: Omit<Address, "id">) => void;
  deleteAddress: (addrId: string) => void;
  placeOrder: (input: PlaceOrderInput) => { ok: boolean; order: Order };
  cancelCustomerOrder: (orderId: string) => boolean;
  canCustomerReviewProduct: (productId: string) => boolean;
  submitProductReview: (input: {
    productId: string;
    rating: number;
    title: string;
    comment: string;
  }) => boolean;
  findOrderByLookup: (orderNumber: string, phoneOrEmail?: string) => Order | undefined;
  loginAdmin: (email: string, name?: string) => void;
  logoutAdmin: () => void;
  updateOrderStatusAdmin: (
    orderId: string,
    status: OrderStatus,
    extras?: { courierName?: string; trackingNumber?: string; adminNotes?: string }
  ) => void;
  saveProductAdmin: (product: Product) => void;
  deleteProductAdmin: (productId: string) => void;
  saveCategoryAdmin: (category: Category) => void;
  deleteCategoryAdmin: (categoryId: string) => void;
  saveBannerAdmin: (banner: HeroBanner) => void;
  deleteBannerAdmin: (bannerId: string) => void;
  saveSettingsAdmin: (settings: SiteSettings) => void;
  resetSampleData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [hydrated, setHydrated] = useState(false);
  const [isUnlockOpen, setIsUnlockOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const openQuickView = useCallback((product: Product) => {
    setQuickViewProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => mergePersisted(prev, parsed));
      }
    } catch {
      // Fallback cleanly to defaults
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const serialized = JSON.stringify(state);
      if (window.localStorage.getItem(STORAGE_KEY) !== serialized) {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Keep several tabs of the demo in step (for example the admin panel and the store).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as Partial<PersistedState>;
        setState((prev) => mergePersisted(prev, parsed));
      } catch {
        // ignore malformed data
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const addToCart = useCallback(
    (
      product: Product,
      colorId: string,
      quantity = 1,
      openDrawer = true
    ): boolean => {
      const cur = stateRef.current;
      const mode = modeOf(cur);
      const raw = cur.products.find((p) => p.id === product.id) ?? product;
      const variant = raw.colors.find((c) => c.id === colorId) ?? raw.colors[0];
      if (!variant || variant.stock <= 0) {
        showToast("This colour is currently sold out.");
        return false;
      }

      if (mode === "wholesale" && !isSoldWholesale(raw)) {
        showToast("This item is retail only.");
        return false;
      }
      if (mode === "retail" && !isSoldRetail(raw)) {
        showToast("Wholesale-only item. Enter your access code to buy it.");
        setIsUnlockOpen(true);
        return false;
      }

      const terms = mode === "wholesale" ? raw.wholesale : undefined;
      const pack = terms && !terms.allowLoose ? terms.packSize : 1;
      const cap = Math.floor(variant.stock / pack) * pack;
      if (cap <= 0) {
        showToast(`Not enough stock for a full pack of ${pack}.`);
        return false;
      }
      let qty = Math.max(1, Math.floor(quantity));
      if (pack > 1) qty = Math.max(pack, Math.ceil(qty / pack) * pack);

      const priced = priceCartItem(
        {
          productId: raw.id,
          productSlug: raw.slug,
          productName: raw.name,
          categoryName: raw.categoryName,
          colorId: variant.id,
          colorName: variant.colorName,
          colorHex: variant.colorHex,
          imageUrl: variant.images[0] ?? "/images/story/atelier.jpg",
          unitPrice: raw.price,
          mrp: raw.mrp,
          quantity: qty,
          maxStock: cap,
        },
        raw,
        mode
      );

      setState((prev) => {
        const existingIdx = prev.cart.findIndex(
          (item) => item.productId === raw.id && item.colorId === variant.id
        );
        const nextCart = [...prev.cart];
        if (existingIdx >= 0) {
          const current = nextCart[existingIdx];
          nextCart[existingIdx] = {
            ...current,
            quantity: Math.min(cap, current.quantity + qty),
            maxStock: cap,
          };
        } else {
          nextCart.push({ ...priced, quantity: Math.min(cap, qty), maxStock: cap });
        }
        return { ...prev, cart: nextCart };
      });

      showToast(
        mode === "wholesale" && qty > 1
          ? `${qty} pcs of ${raw.name} added to bag`
          : `${raw.name} added to bag`
      );
      if (openDrawer) setIsCartOpen(true);
      return true;
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, colorId: string, delta: number) => {
      setState((prev) => {
        const mode = modeOf(prev);
        const nextCart = prev.cart
          .map((item) => {
            if (item.productId !== productId || item.colorId !== colorId) return item;
            const raw = prev.products.find((p) => p.id === productId);
            const variant = raw?.colors.find((c) => c.id === colorId);
            const stock = variant?.stock ?? item.maxStock;
            const terms =
              mode === "wholesale" && raw && isSoldWholesale(raw) ? raw.wholesale : undefined;
            const pack = terms && !terms.allowLoose ? terms.packSize : 1;
            let nextQty = item.quantity + delta;
            if (pack > 1) {
              nextQty =
                delta < 0
                  ? Math.floor(nextQty / pack) * pack
                  : Math.ceil(nextQty / pack) * pack;
            }
            if (nextQty <= 0) return null;
            const cap = Math.max(pack, Math.floor(stock / pack) * pack);
            return { ...item, quantity: Math.min(cap, nextQty), maxStock: cap };
          })
          .filter((x): x is CartItem => x !== null);
        return { ...prev, cart: nextCart };
      });
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, colorId: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter(
          (item) => !(item.productId === productId && item.colorId === colorId)
        ),
      }));
      showToast("Removed from bag");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const setGiftWrap = useCallback((val: boolean) => {
    setState((prev) => ({ ...prev, giftWrap: val }));
  }, []);

  const setGiftMessage = useCallback((val: string) => {
    setState((prev) => ({ ...prev, giftMessage: val.slice(0, 200) }));
  }, []);

  const toggleFavourite = useCallback(
    (productId: string, productName?: string) => {
      setState((prev) => {
        const exists = prev.favourites.includes(productId);
        const nextFavs = exists
          ? prev.favourites.filter((id) => id !== productId)
          : [...prev.favourites, productId];
        showToast(
          exists
            ? `Removed ${productName ?? "bag"} from favourites`
            : `Saved ${productName ?? "bag"} to favourites`
        );
        return { ...prev, favourites: nextFavs };
      });
    },
    [showToast]
  );

  const isFavourite = useCallback(
    (productId: string) => state.favourites.includes(productId),
    [state.favourites]
  );

  const loginDemoCustomer = useCallback(() => {
    setState((prev) => ({ ...prev, customer: MEYORA_DEMO_CUSTOMER }));
    showToast("Signed in as Ananya Verma");
  }, [showToast]);

  const loginWithEmail = useCallback(
    (email: string, name?: string) => {
      const cleanName =
        name?.trim() ||
        email
          .split("@")[0]
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
      setState((prev) => ({
        ...prev,
        customer: {
          id: `cust-${Date.now()}`,
          name: cleanName,
          email: email.trim(),
          phone: prev.customer?.phone ?? "9811223344",
          addresses: prev.customer?.addresses ?? [],
        },
      }));
      showToast(`Welcome back, ${cleanName}`);
    },
    [showToast]
  );

  const signupCustomer = useCallback(
    (input: { name: string; email: string; phone: string }) => {
      setState((prev) => ({
        ...prev,
        customer: {
          id: `cust-${Date.now()}`,
          name: input.name.trim(),
          email: input.email.trim(),
          phone: input.phone.trim(),
          addresses: [],
        },
      }));
      showToast("Account created");
    },
    [showToast]
  );

  const logoutCustomer = useCallback(() => {
    setState((prev) => ({ ...prev, customer: null }));
    showToast("Signed out");
  }, [showToast]);

  const saveAddress = useCallback(
    (addr: Omit<Address, "id">) => {
      setState((prev) => {
        if (!prev.customer) return prev;
        const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
        const existing = addr.isDefault
          ? prev.customer.addresses.map((a) => ({ ...a, isDefault: false }))
          : prev.customer.addresses;
        return {
          ...prev,
          customer: {
            ...prev.customer,
            addresses: [...existing, newAddr],
          },
        };
      });
      showToast("Delivery address saved");
    },
    [showToast]
  );

  const deleteAddress = useCallback(
    (addrId: string) => {
      setState((prev) => {
        if (!prev.customer) return prev;
        return {
          ...prev,
          customer: {
            ...prev.customer,
            addresses: prev.customer.addresses.filter((a) => a.id !== addrId),
          },
        };
      });
      showToast("Address removed");
    },
    [showToast]
  );

  const placeOrder = useCallback(
    (input: PlaceOrderInput): { ok: boolean; order: Order } => {
      const cur = stateRef.current;
      const mode = modeOf(cur);
      const isWholesaleOrder = mode === "wholesale";
      const pricedLines = priceCart(cur);
      const lines = pricedLines.filter((c) => !c.blockedReason);
      const now = new Date().toISOString();
      const randNum = Math.floor(1100 + Math.random() * 8800);
      const orderNumber = isWholesaleOrder ? `MYR-W-${randNum}` : `MYR-2026-${randNum}`;
      const invoiceNumber = isWholesaleOrder ? `INV-MYR-W-${randNum}` : `INV-MYR-${randNum}`;
      const subtotal = lines.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0);
      const useGift = !isWholesaleOrder && (input.giftWrap ?? cur.giftWrap);
      const giftFee = useGift ? cur.settings.giftWrapFee : 0;
      const codFee = input.paymentMethod === "COD" ? 100 : 0;
      const shippingFee = 0;
      const totalAmount = subtotal + giftFee + codFee + shippingFee;

      const failed = Boolean(input.simulateFailure) || lines.length === 0;

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber,
        invoiceNumber,
        customerId: cur.customer?.id,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        shippingAddress: input.address,
        status: failed ? "PENDING" : "CONFIRMED",
        paymentStatus: failed
          ? "FAILED"
          : input.paymentMethod === "COD"
          ? "PENDING"
          : "PAID",
        paymentMethod: input.paymentMethod,
        paymentReference:
          !failed && input.paymentMethod === "RAZORPAY_PREPAID"
            ? `pay_MYR${randNum}88`
            : undefined,
        giftWrap: useGift,
        giftMessage: useGift ? input.giftMessage || cur.giftMessage : undefined,
        giftFee,
        subtotal,
        discountAmount: 0,
        shippingFee,
        codFee,
        totalAmount,
        items: lines.map((c, idx) => ({
          id: `oi-${Date.now()}-${idx}`,
          productId: c.productId,
          productSlug: c.productSlug,
          productName: c.productName,
          colorId: c.colorId,
          colorName: c.colorName,
          colorHex: c.colorHex,
          imageUrl: c.imageUrl,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
          mrp: c.mrp,
          lineTotal: c.lineTotal ?? c.unitPrice * c.quantity,
          packSize: c.isWholesaleLine ? c.packSize : undefined,
        })),
        createdAt: now,
        updatedAt: now,
        channel: isWholesaleOrder ? "wholesale" : "retail",
        wholesaleBuyer: isWholesaleOrder ? cur.wholesaleSession?.buyerName : undefined,
        accessCode: isWholesaleOrder ? cur.wholesaleSession?.code : undefined,
        stockCommitted: !failed,
        statusHistory: failed
          ? [{ status: "PENDING", label: "Payment authorization failed", timestamp: now }]
          : [
              {
                status: "PENDING",
                label: isWholesaleOrder ? "Wholesale order placed" : "Order placed",
                timestamp: now,
              },
              {
                status: "CONFIRMED",
                label:
                  input.paymentMethod === "COD"
                    ? "Cash on Delivery order confirmed"
                    : "Prepaid payment verified",
                timestamp: now,
              },
            ],
      };

      setState((prev) => {
        // One shared stock count: retail and wholesale orders draw from the same variants.
        const products = failed
          ? prev.products
          : prev.products.map((p) => {
              const sold = newOrder.items.filter((it) => it.productId === p.id);
              if (sold.length === 0) return p;
              return {
                ...p,
                colors: p.colors.map((c) => {
                  const qty = sold
                    .filter((it) => it.colorId === c.id)
                    .reduce((sum, it) => sum + it.quantity, 0);
                  return qty > 0 ? { ...c, stock: Math.max(0, c.stock - qty) } : c;
                }),
              };
            });
        return {
          ...prev,
          products,
          orders: [newOrder, ...prev.orders],
          cart: failed ? prev.cart : [],
          giftWrap: failed ? prev.giftWrap : false,
          giftMessage: failed ? prev.giftMessage : "",
        };
      });

      return { ok: !failed, order: newOrder };
    },
    []
  );

  const cancelCustomerOrder = useCallback(
    (orderId: string): boolean => {
      let didCancel = false;
      let returned: Order | null = null;
      const now = new Date().toISOString();
      setState((prev) => {
        const nextOrders = prev.orders.map((ord) => {
          if (
            ord.id === orderId &&
            (ord.status === "PENDING" ||
              ord.status === "CONFIRMED" ||
              ord.status === "PACKING")
          ) {
            didCancel = true;
            returned = ord.stockCommitted && !ord.stockReturned ? ord : null;
            return {
              ...ord,
              stockReturned: ord.stockCommitted ? true : ord.stockReturned,
              status: "CANCELLED" as OrderStatus,
              paymentStatus:
                ord.paymentStatus === "PAID" ? ("REFUNDED" as const) : ord.paymentStatus,
              refundStatus:
                ord.paymentStatus === "PAID" ? ("PROCESSED" as const) : ("NONE" as const),
              refundedAmount: ord.paymentStatus === "PAID" ? ord.totalAmount : 0,
              updatedAt: now,
              statusHistory: [
                ...ord.statusHistory,
                {
                  status: "CANCELLED" as OrderStatus,
                  label: "Cancelled by customer before dispatch",
                  timestamp: now,
                },
              ],
            };
          }
          return ord;
        });
        return {
          ...prev,
          orders: nextOrders,
          products: returned ? returnStock(prev.products, returned) : prev.products,
        };
      });
      if (didCancel) showToast("Order cancelled successfully");
      return didCancel;
    },
    [showToast]
  );

  const canCustomerReviewProduct = useCallback(
    (productId: string) => {
      if (!state.customer) return false;
      return state.orders.some(
        (o) =>
          o.status === "DELIVERED" &&
          (o.customerId === state.customer?.id ||
            o.customerEmail.toLowerCase() === state.customer?.email.toLowerCase()) &&
          o.items.some((item) => item.productId === productId)
      );
    },
    [state.customer, state.orders]
  );

  const submitProductReview = useCallback(
    (input: {
      productId: string;
      rating: number;
      title: string;
      comment: string;
    }): boolean => {
      if (!state.customer) return false;
      const newRev: ProductReview = {
        id: `rev-${Date.now()}`,
        productId: input.productId,
        customerId: state.customer.id,
        authorName: state.customer.name,
        rating: input.rating,
        title: input.title.trim(),
        comment: input.comment.trim(),
        createdAt: new Date().toISOString(),
        verifiedPurchase: true,
      };
      setState((prev) => ({
        ...prev,
        reviews: [newRev, ...prev.reviews],
      }));
      showToast("Thank you for sharing your review");
      return true;
    },
    [state.customer, showToast]
  );

  const findOrderByLookup = useCallback(
    (orderNumber: string, phoneOrEmail?: string) => {
      const normalized = orderNumber.trim().toLowerCase();
      const contact = phoneOrEmail?.trim().toLowerCase();
      return state.orders.find((o) => {
        const numMatch = o.orderNumber.toLowerCase() === normalized;
        if (!numMatch) return false;
        if (!contact) return true;
        return (
          o.customerEmail.toLowerCase() === contact ||
          o.customerPhone.replace(/\D/g, "").endsWith(contact.replace(/\D/g, ""))
        );
      });
    },
    [state.orders]
  );

  const loginAdmin = useCallback(
    (email: string, name?: string) => {
      setState((prev) => ({
        ...prev,
        adminUser: {
          email: email.trim() || "Gaurigupta741@gmail.com",
          name: name?.trim() || "Gauri Gupta",
        },
      }));
      showToast("Signed into Meyora Admin");
    },
    [showToast]
  );

  const logoutAdmin = useCallback(() => {
    setState((prev) => ({ ...prev, adminUser: null }));
    showToast("Signed out of Admin");
  }, [showToast]);

  const updateOrderStatusAdmin = useCallback(
    (
      orderId: string,
      status: OrderStatus,
      extras?: { courierName?: string; trackingNumber?: string; adminNotes?: string }
    ) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        const giveBack = Boolean(
          status === "CANCELLED" && target && target.stockCommitted && !target.stockReturned
        );
        return {
        ...prev,
        products: giveBack && target ? returnStock(prev.products, target) : prev.products,
        orders: prev.orders.map((ord) => {
          if (ord.id !== orderId) return ord;
          const nextHistory =
            ord.status === status
              ? ord.statusHistory
              : [
                  ...ord.statusHistory,
                  {
                    status,
                    label: `Marked as ${status.toLowerCase()}`,
                    timestamp: now,
                  },
                ];
          return {
            ...ord,
            status,
            courierName: extras?.courierName ?? ord.courierName,
            trackingNumber: extras?.trackingNumber ?? ord.trackingNumber,
            adminNotes: extras?.adminNotes ?? ord.adminNotes,
            updatedAt: now,
            stockReturned: giveBack ? true : ord.stockReturned,
            statusHistory: nextHistory,
          };
        }),
        };
      });
      showToast("Order updated");
    },
    [showToast]
  );

  const saveProductAdmin = useCallback(
    (product: Product) => {
      setState((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        return {
          ...prev,
          products: exists
            ? prev.products.map((p) => (p.id === product.id ? product : p))
            : [product, ...prev.products],
        };
      });
      showToast("Product saved");
    },
    [showToast]
  );

  const deleteProductAdmin = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      }));
      showToast("Product removed");
    },
    [showToast]
  );

  const saveCategoryAdmin = useCallback(
    (category: Category) => {
      setState((prev) => {
        const exists = prev.categories.some((c) => c.id === category.id);
        return {
          ...prev,
          categories: exists
            ? prev.categories.map((c) => (c.id === category.id ? category : c))
            : [...prev.categories, category],
        };
      });
      showToast("Category saved");
    },
    [showToast]
  );

  const deleteCategoryAdmin = useCallback(
    (categoryId: string) => {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      }));
      showToast("Category removed");
    },
    [showToast]
  );

  const saveBannerAdmin = useCallback(
    (banner: HeroBanner) => {
      setState((prev) => {
        const exists = prev.banners.some((b) => b.id === banner.id);
        return {
          ...prev,
          banners: exists
            ? prev.banners.map((b) => (b.id === banner.id ? banner : b))
            : [...prev.banners, banner],
        };
      });
      showToast("Banner saved");
    },
    [showToast]
  );

  const deleteBannerAdmin = useCallback(
    (bannerId: string) => {
      setState((prev) => ({
        ...prev,
        banners: prev.banners.filter((b) => b.id !== bannerId),
      }));
      showToast("Banner removed");
    },
    [showToast]
  );

  const saveSettingsAdmin = useCallback(
    (settings: SiteSettings) => {
      setState((prev) => ({ ...prev, settings }));
      showToast("Store settings updated");
    },
    [showToast]
  );

  const generateAccessCode = useCallback(
    (input: { buyerName: string; buyerPhone?: string }): AccessCode => {
      const cur = stateRef.current;
      const taken = new Set(cur.accessCodes.map((c) => c.code));
      const now = Date.now();
      const record: AccessCode = {
        id: `code-${now}`,
        code: generateCodeString(taken),
        buyerName: input.buyerName.trim() || "Unnamed buyer",
        buyerPhone: input.buyerPhone?.trim() || undefined,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(
          now + cur.settings.wholesale.codeValidityMinutes * 60_000
        ).toISOString(),
        status: "ACTIVE",
      };
      setState((prev) => ({ ...prev, accessCodes: [record, ...prev.accessCodes] }));
      return record;
    },
    []
  );

  const revokeAccessCode = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        accessCodes: prev.accessCodes.map((c) =>
          c.id === id && c.status === "ACTIVE" ? { ...c, status: "REVOKED" } : c
        ),
      }));
      showToast("Code revoked");
    },
    [showToast]
  );

  const redeemAccessCode = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      const cur = stateRef.current;
      const cfg = cur.settings.wholesale;
      if (!cfg.enabled) {
        return { ok: false, error: "Wholesale access is switched off right now." };
      }
      const normalized = normalizeCode(raw);
      if (normalized.length < 6) {
        return { ok: false, error: "Enter the 6-character code you were given." };
      }
      const record = cur.accessCodes.find((c) => c.code === normalized);
      if (!record) {
        return { ok: false, error: "That code is not valid. Check it and try again." };
      }
      const status = codeStatus(record);
      if (status === "USED") {
        return { ok: false, error: "This code has already been used. Ask for a new one." };
      }
      if (status === "EXPIRED") {
        return { ok: false, error: "This code has expired. Ask for a new one." };
      }
      if (status === "REVOKED") {
        return { ok: false, error: "This code is no longer valid." };
      }

      const now = Date.now();
      const session: WholesaleSession = {
        codeId: record.id,
        code: record.code,
        buyerName: record.buyerName,
        startedAt: new Date(now).toISOString(),
        expiresAt: new Date(now + cfg.sessionMinutes * 60_000).toISOString(),
      };
      setState((prev) => ({
        ...prev,
        accessCodes: prev.accessCodes.map((c) =>
          c.id === record.id
            ? {
                ...c,
                status: cfg.singleUse ? "USED" : c.status,
                usedAt: new Date(now).toISOString(),
              }
            : c
        ),
        wholesaleSession: session,
      }));
      setIsUnlockOpen(false);
      showToast(`Wholesale prices unlocked for ${cfg.sessionMinutes} minutes`);
      return { ok: true };
    },
    [showToast]
  );

  const endWholesaleSession = useCallback(() => {
    setState((prev) => ({ ...prev, wholesaleSession: null }));
    showToast("Wholesale session ended. Showing retail prices");
  }, [showToast]);

  // Close the session as soon as its time is up.
  useEffect(() => {
    if (!state.wholesaleSession) return;
    const id = window.setInterval(() => {
      const session = stateRef.current.wholesaleSession;
      if (session && new Date(session.expiresAt).getTime() <= Date.now()) {
        setState((prev) => ({ ...prev, wholesaleSession: null }));
        showToast("Wholesale session ended. Prices are back to retail");
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.wholesaleSession, showToast]);

  const resetSampleData = useCallback(() => {
    setState(DEFAULT_STATE);
    window.localStorage.removeItem(STORAGE_KEY);
    showToast("Sample storefront data restored");
  }, [showToast]);

  const isWholesale = useMemo(
    () => modeOf(state) === "wholesale",
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.wholesaleSession, state.settings.wholesale.enabled]
  );
  const mode: PriceMode = isWholesale ? "wholesale" : "retail";

  const storefrontProducts = useMemo(
    () =>
      state.products
        .map((p) => toStorefrontProduct(p, mode))
        .filter((p): p is Product => p !== null),
    [state.products, mode]
  );

  const pricedCart = useMemo(
    () => priceCart(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.cart, state.products, mode]
  );

  const cartCount = useMemo(
    () => pricedCart.reduce((sum, item) => sum + item.quantity, 0),
    [pricedCart]
  );

  const cartSummary = useMemo<CartSummary>(() => {
    const valid = pricedCart.filter((i) => !i.blockedReason);
    const subtotal = valid.reduce((sum, i) => sum + (i.lineTotal ?? 0), 0);
    const minOrderValue = isWholesale ? state.settings.wholesale.minOrderValue : 0;
    const moqMet = subtotal >= minOrderValue;
    const blockedCount = pricedCart.length - valid.length;
    return {
      isWholesale,
      subtotal,
      minOrderValue,
      moqMet,
      shortfall: Math.max(0, minOrderValue - subtotal),
      blockedCount,
      canCheckout: pricedCart.length > 0 && blockedCount === 0 && moqMet,
    };
  }, [pricedCart, isWholesale, state.settings.wholesale.minOrderValue]);

  const cartSubtotal = cartSummary.subtotal;

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated,
      products: storefrontProducts,
      allProducts: state.products,
      accessCodes: state.accessCodes,
      wholesaleSession: state.wholesaleSession,
      isWholesale,
      isUnlockOpen,
      setIsUnlockOpen,
      cartSummary,
      generateAccessCode,
      revokeAccessCode,
      redeemAccessCode,
      endWholesaleSession,
      categories: state.categories,
      banners: state.banners,
      reviews: state.reviews,
      settings: state.settings,
      orders: state.orders,
      cart: pricedCart,
      cartCount,
      cartSubtotal,
      giftWrap: state.giftWrap,
      setGiftWrap,
      giftMessage: state.giftMessage,
      setGiftMessage,
      favourites: state.favourites,
      customer: state.customer,
      adminUser: state.adminUser,
      isCartOpen,
      setIsCartOpen,
      isSearchOpen,
      setIsSearchOpen,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      toastMessage,
      showToast,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleFavourite,
      isFavourite,
      loginDemoCustomer,
      loginWithEmail,
      signupCustomer,
      logoutCustomer,
      saveAddress,
      deleteAddress,
      placeOrder,
      cancelCustomerOrder,
      canCustomerReviewProduct,
      submitProductReview,
      findOrderByLookup,
      loginAdmin,
      logoutAdmin,
      updateOrderStatusAdmin,
      saveProductAdmin,
      deleteProductAdmin,
      saveCategoryAdmin,
      deleteCategoryAdmin,
      saveBannerAdmin,
      deleteBannerAdmin,
      saveSettingsAdmin,
      resetSampleData,
    }),
    [
      hydrated,
      state,
      storefrontProducts,
      pricedCart,
      isWholesale,
      isUnlockOpen,
      cartSummary,
      generateAccessCode,
      revokeAccessCode,
      redeemAccessCode,
      endWholesaleSession,
      cartCount,
      cartSubtotal,
      setGiftWrap,
      setGiftMessage,
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      toastMessage,
      showToast,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleFavourite,
      isFavourite,
      loginDemoCustomer,
      loginWithEmail,
      signupCustomer,
      logoutCustomer,
      saveAddress,
      deleteAddress,
      placeOrder,
      cancelCustomerOrder,
      canCustomerReviewProduct,
      submitProductReview,
      findOrderByLookup,
      loginAdmin,
      logoutAdmin,
      updateOrderStatusAdmin,
      saveProductAdmin,
      deleteProductAdmin,
      saveCategoryAdmin,
      deleteCategoryAdmin,
      saveBannerAdmin,
      deleteBannerAdmin,
      saveSettingsAdmin,
      resetSampleData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
