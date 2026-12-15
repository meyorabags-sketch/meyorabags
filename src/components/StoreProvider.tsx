"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
import type {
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
} from "@/lib/types";

const STORAGE_KEY = "meyora_bags_state_v2";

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
}

const DEFAULT_STATE: PersistedState = {
  products: MEYORA_PRODUCTS,
  categories: MEYORA_CATEGORIES,
  banners: MEYORA_BANNERS,
  reviews: MEYORA_REVIEWS,
  settings: MEYORA_SETTINGS,
  orders: MEYORA_SAMPLE_ORDERS,
  cart: [],
  giftWrap: false,
  giftMessage: "",
  favourites: ["eAplToKM", "xpbWPTJD"],
  customer: MEYORA_DEMO_CUSTOMER,
  adminUser: null,
};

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

interface StoreContextValue {
  hydrated: boolean;
  products: Product[];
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
  const [hydrated, setHydrated] = useState(false);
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
        setState((prev) => ({
          ...prev,
          ...parsed,
          settings: { ...MEYORA_SETTINGS, ...(parsed.settings ?? {}) },
        }));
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
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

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
      const variant =
        product.colors.find((c) => c.id === colorId) ?? product.colors[0];
      if (!variant || variant.stock <= 0) {
        showToast("This colour is currently sold out.");
        return false;
      }

      setState((prev) => {
        const existingIdx = prev.cart.findIndex(
          (item) =>
            item.productId === product.id && item.colorId === variant.id
        );
        const nextCart = [...prev.cart];
        if (existingIdx >= 0) {
          const current = nextCart[existingIdx];
          const updatedQty = Math.min(
            variant.stock,
            current.quantity + quantity
          );
          nextCart[existingIdx] = {
            ...current,
            quantity: updatedQty,
            maxStock: variant.stock,
          };
        } else {
          nextCart.push({
            productId: product.id,
            productSlug: product.slug,
            productName: product.name,
            categoryName: product.categoryName,
            colorId: variant.id,
            colorName: variant.colorName,
            colorHex: variant.colorHex,
            imageUrl: variant.images[0] ?? "/images/story/atelier.jpg",
            unitPrice: product.price,
            mrp: product.mrp,
            quantity: Math.min(variant.stock, Math.max(1, quantity)),
            maxStock: variant.stock,
          });
        }
        return { ...prev, cart: nextCart };
      });

      showToast(`${product.name} added to bag`);
      if (openDrawer) setIsCartOpen(true);
      return true;
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, colorId: string, delta: number) => {
      setState((prev) => {
        const nextCart = prev.cart
          .map((item) => {
            if (item.productId === productId && item.colorId === colorId) {
              const nextQty = item.quantity + delta;
              if (nextQty <= 0) return null;
              return {
                ...item,
                quantity: Math.min(item.maxStock, nextQty),
              };
            }
            return item;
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
      const now = new Date().toISOString();
      const randNum = Math.floor(1100 + Math.random() * 8800);
      const orderNumber = `MYR-2026-${randNum}`;
      const invoiceNumber = `INV-MYR-${randNum}`;
      const subtotal = state.cart.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );
      const useGift = input.giftWrap ?? state.giftWrap;
      const giftFee = useGift ? state.settings.giftWrapFee : 0;
      const codFee = input.paymentMethod === "COD" ? 100 : 0;
      const shippingFee = 0;
      const totalAmount = subtotal + giftFee + codFee + shippingFee;

      const failed = Boolean(input.simulateFailure);

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber,
        invoiceNumber,
        customerId: state.customer?.id,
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
        giftMessage: useGift ? input.giftMessage || state.giftMessage : undefined,
        giftFee,
        subtotal,
        discountAmount: 0,
        shippingFee,
        codFee,
        totalAmount,
        items: state.cart.map((c, idx) => ({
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
          lineTotal: c.unitPrice * c.quantity,
        })),
        createdAt: now,
        updatedAt: now,
        statusHistory: failed
          ? [{ status: "PENDING", label: "Payment authorization failed", timestamp: now }]
          : [
              { status: "PENDING", label: "Order placed", timestamp: now },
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

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        cart: failed ? prev.cart : [],
        giftWrap: failed ? prev.giftWrap : false,
        giftMessage: failed ? prev.giftMessage : "",
      }));

      return { ok: !failed, order: newOrder };
    },
    [state.cart, state.customer?.id, state.giftMessage, state.giftWrap, state.settings.giftWrapFee]
  );

  const cancelCustomerOrder = useCallback(
    (orderId: string): boolean => {
      let didCancel = false;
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
            return {
              ...ord,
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
        return { ...prev, orders: nextOrders };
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
      setState((prev) => ({
        ...prev,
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
            statusHistory: nextHistory,
          };
        }),
      }));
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

  const resetSampleData = useCallback(() => {
    setState(DEFAULT_STATE);
    window.localStorage.removeItem(STORAGE_KEY);
    showToast("Sample storefront data restored");
  }, [showToast]);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotal = useMemo(
    () =>
      state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [state.cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated,
      products: state.products,
      categories: state.categories,
      banners: state.banners,
      reviews: state.reviews,
      settings: state.settings,
      orders: state.orders,
      cart: state.cart,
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
