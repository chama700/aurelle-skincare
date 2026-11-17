"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { defaultVariant, getProduct } from "./products";
import { priceCart, validateCoupon, type CartInput, type CartTotals, type CouponResult, type PricedLine } from "./promotions";
import { useNow, useStorageItem } from "./hooks";

export interface CartItem {
  slug: string;
  variantId: string;
  qty: number;
}

export type CartLine = PricedLine;

interface PersistedState {
  cart: CartItem[];
  wishlist: string[];
  recent: string[];
  couponCode: string | null;
  searches: string[];
}

interface State extends PersistedState {
  hydrated: boolean;
}

type Action =
  | { type: "hydrate"; payload: Partial<PersistedState> & { discountCode?: string | null } }
  | { type: "add"; items: CartItem[] }
  | { type: "setQty"; slug: string; variantId: string; qty: number }
  | { type: "remove"; slug: string; variantId: string }
  | { type: "clearCart" }
  | { type: "toggleWish"; slug: string }
  | { type: "addWish"; slug: string }
  | { type: "viewed"; slug: string }
  | { type: "setCoupon"; code: string | null }
  | { type: "search"; term: string }
  | { type: "clearSearches" };

export const MAX_QTY = 10;
const STORAGE_KEY = "aurelle:state:v1";

const initialState: State = { cart: [], wishlist: [], recent: [], couponCode: null, searches: [], hydrated: false };

function stockFor(slug: string, variantId: string) {
  return getProduct(slug)?.variants.find((v) => v.id === variantId)?.stock ?? 0;
}

function capQty(slug: string, variantId: string, qty: number) {
  return Math.max(0, Math.min(MAX_QTY, stockFor(slug, variantId), qty));
}

function sanitizeCart(items: unknown): CartItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .filter((i): i is CartItem => {
      if (!i || typeof i !== "object") return false;
      const c = i as CartItem;
      const p = getProduct(c.slug);
      return Boolean(p && p.variants.some((v) => v.id === c.variantId) && c.qty > 0);
    })
    .map((i) => ({ ...i, qty: capQty(i.slug, i.variantId, i.qty) }))
    .filter((i) => i.qty > 0);
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate": {
      const p = action.payload;
      return {
        cart: sanitizeCart(p.cart),
        wishlist: (p.wishlist ?? []).filter((s) => getProduct(s)),
        recent: (p.recent ?? []).filter((s) => getProduct(s)),
        couponCode: p.couponCode ?? p.discountCode ?? null,
        searches: Array.isArray(p.searches) ? p.searches.slice(0, 6) : [],
        hydrated: true,
      };
    }
    case "add": {
      let cart = [...state.cart];
      for (const item of action.items) {
        const existing = cart.find((i) => i.slug === item.slug && i.variantId === item.variantId);
        if (existing) {
          cart = cart.map((i) => (i === existing ? { ...i, qty: capQty(i.slug, i.variantId, i.qty + item.qty) } : i));
        } else {
          const qty = capQty(item.slug, item.variantId, item.qty);
          if (qty > 0) cart.push({ slug: item.slug, variantId: item.variantId, qty });
        }
      }
      return { ...state, cart };
    }
    case "setQty": {
      const qty = capQty(action.slug, action.variantId, action.qty);
      const match = (i: CartItem) => i.slug === action.slug && i.variantId === action.variantId;
      return {
        ...state,
        cart: qty <= 0 ? state.cart.filter((i) => !match(i)) : state.cart.map((i) => (match(i) ? { ...i, qty } : i)),
      };
    }
    case "remove":
      return { ...state, cart: state.cart.filter((i) => !(i.slug === action.slug && i.variantId === action.variantId)) };
    case "clearCart":
      return { ...state, cart: [], couponCode: null };
    case "toggleWish":
      return {
        ...state,
        wishlist: state.wishlist.includes(action.slug)
          ? state.wishlist.filter((s) => s !== action.slug)
          : [action.slug, ...state.wishlist],
      };
    case "addWish":
      return state.wishlist.includes(action.slug) ? state : { ...state, wishlist: [action.slug, ...state.wishlist] };
    case "viewed":
      return { ...state, recent: [action.slug, ...state.recent.filter((s) => s !== action.slug)].slice(0, 10) };
    case "setCoupon":
      return { ...state, couponCode: action.code };
    case "search": {
      const term = action.term.trim();
      if (term.length < 2) return state;
      return {
        ...state,
        searches: [term, ...state.searches.filter((s) => s.toLowerCase() !== term.toLowerCase())].slice(0, 6),
      };
    }
    case "clearSearches":
      return { ...state, searches: [] };
    default:
      return state;
  }
}

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; onClick: () => void };
}

interface StoreValue {
  hydrated: boolean;
  totals: CartTotals;
  lines: CartLine[];
  itemCount: number;
  couponCode: string | null;
  firstOrder: boolean;
  wishlist: string[];
  recent: string[];
  searches: string[];
  addToCart: (slug: string, variantId: string, qty?: number, opts?: { silent?: boolean }) => void;
  addManyToCart: (items: { slug: string; variantId?: string; qty?: number }[]) => void;
  setQty: (slug: string, variantId: string, qty: number) => void;
  removeFromCart: (slug: string, variantId: string) => void;
  moveToWishlist: (slug: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  markViewed: (slug: string) => void;
  applyCoupon: (code: string) => CouponResult;
  removeCoupon: () => void;
  rememberSearch: (term: string) => void;
  clearSearches: () => void;
  // UI
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  quickView: string | null;
  setQuickView: (slug: string | null) => void;
  toasts: Toast[];
  notify: (message: string, action?: Toast["action"]) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export const ORDERS_KEY = "aurelle:orders:v1";

function toInputs(cart: CartItem[]): CartInput[] {
  return cart.flatMap((item) => {
    const product = getProduct(item.slug);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    return product && variant ? [{ ...item, product, variant }] : [];
  });
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickView, setQuickView] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const now = useNow(60_000);
  const ordersRaw = useStorageItem(ORDERS_KEY);
  const firstOrder = useMemo(() => {
    try {
      return !ordersRaw || (JSON.parse(ordersRaw) as unknown[]).length === 0;
    } catch {
      return true;
    }
  }, [ordersRaw]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      dispatch({ type: "hydrate", payload: raw ? JSON.parse(raw) : {} });
    } catch {
      dispatch({ type: "hydrate", payload: {} });
    }
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { cart, wishlist, recent, couponCode, searches } = state;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, wishlist, recent, couponCode, searches }));
    } catch {
      /* storage unavailable — state still works in memory */
    }
  }, [state]);

  // Keep tabs in sync: another tab updating the bag updates this one
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        dispatch({ type: "hydrate", payload: JSON.parse(e.newValue) });
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const notify = useCallback<StoreValue["notify"]>((message, action) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message, action }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), action ? 5200 : 3400);
  }, []);

  const inputs = useMemo(() => toInputs(state.cart), [state.cart]);
  const totals = useMemo(
    () => priceCart(inputs, { code: state.couponCode, firstOrder, now, method: "standard" }),
    [inputs, state.couponCode, firstOrder, now],
  );

  const addToCart = useCallback<StoreValue["addToCart"]>(
    (slug, variantId, qty = 1, opts) => {
      if (stockFor(slug, variantId) <= 0) {
        notify("This size is sold out — we'll restock soon.");
        return;
      }
      dispatch({ type: "add", items: [{ slug, variantId, qty }] });
      if (!opts?.silent) setCartOpen(true);
    },
    [notify],
  );

  const addManyToCart = useCallback<StoreValue["addManyToCart"]>((items) => {
    const resolved = items.flatMap((i) => {
      const p = getProduct(i.slug);
      if (!p) return [];
      const variantId = i.variantId ?? defaultVariant(p).id;
      return stockFor(i.slug, variantId) > 0 ? [{ slug: i.slug, variantId, qty: i.qty ?? 1 }] : [];
    });
    if (!resolved.length) return;
    dispatch({ type: "add", items: resolved });
    setCartOpen(true);
  }, []);

  const setQty = useCallback((slug: string, variantId: string, qty: number) => {
    dispatch({ type: "setQty", slug, variantId, qty });
  }, []);

  const removeFromCart = useCallback(
    (slug: string, variantId: string) => {
      const item = state.cart.find((i) => i.slug === slug && i.variantId === variantId);
      dispatch({ type: "remove", slug, variantId });
      const name = getProduct(slug)?.name ?? "Item";
      if (item) {
        notify(`${name} removed from your bag`, {
          label: "Undo",
          onClick: () => dispatch({ type: "add", items: [item] }),
        });
      }
    },
    [state.cart, notify],
  );

  const moveToWishlist = useCallback(
    (slug: string, variantId: string) => {
      dispatch({ type: "remove", slug, variantId });
      dispatch({ type: "addWish", slug });
      notify(`${getProduct(slug)?.name ?? "Item"} moved to your wishlist`);
    },
    [notify],
  );

  const clearCart = useCallback(() => dispatch({ type: "clearCart" }), []);

  const toggleWishlist = useCallback(
    (slug: string) => {
      const adding = !state.wishlist.includes(slug);
      dispatch({ type: "toggleWish", slug });
      const name = getProduct(slug)?.name ?? "Product";
      notify(adding ? `${name} saved to your wishlist` : `${name} removed from your wishlist`);
    },
    [state.wishlist, notify],
  );

  const isWishlisted = useCallback((slug: string) => state.wishlist.includes(slug), [state.wishlist]);

  const markViewed = useCallback((slug: string) => dispatch({ type: "viewed", slug }), []);

  const applyCoupon = useCallback(
    (code: string) => {
      const base = totals.subtotal - totals.automatic.reduce((s, a) => s + a.amount, 0);
      const result = validateCoupon(code, base, firstOrder);
      if (result.ok) dispatch({ type: "setCoupon", code: result.coupon.code });
      return result;
    },
    [totals, firstOrder],
  );

  const removeCoupon = useCallback(() => dispatch({ type: "setCoupon", code: null }), []);
  const rememberSearch = useCallback((term: string) => dispatch({ type: "search", term }), []);
  const clearSearches = useCallback(() => dispatch({ type: "clearSearches" }), []);

  const value: StoreValue = {
    hydrated: state.hydrated,
    totals,
    lines: totals.lines,
    itemCount: totals.itemCount,
    couponCode: state.couponCode,
    firstOrder,
    wishlist: state.wishlist,
    recent: state.recent,
    searches: state.searches,
    addToCart,
    addManyToCart,
    setQty,
    removeFromCart,
    moveToWishlist,
    clearCart,
    toggleWishlist,
    isWishlisted,
    markViewed,
    applyCoupon,
    removeCoupon,
    rememberSearch,
    clearSearches,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    menuOpen,
    setMenuOpen,
    quickView,
    setQuickView,
    toasts,
    notify,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

const noop = () => {};

const emptyTotals = priceCart([], { code: null, firstOrder: true, now: null });

/**
 * Inert store used when a segment renders outside the provider
 * (e.g. Next.js instant-navigation validation renders segments in isolation).
 */
const fallbackStore: StoreValue = {
  hydrated: false,
  totals: emptyTotals,
  lines: [],
  itemCount: 0,
  couponCode: null,
  firstOrder: true,
  wishlist: [],
  recent: [],
  searches: [],
  addToCart: noop,
  addManyToCart: noop,
  setQty: noop,
  removeFromCart: noop,
  moveToWishlist: noop,
  clearCart: noop,
  toggleWishlist: noop,
  isWishlisted: () => false,
  markViewed: noop,
  applyCoupon: () => ({ ok: false, message: "Unavailable" }),
  removeCoupon: noop,
  rememberSearch: noop,
  clearSearches: noop,
  cartOpen: false,
  setCartOpen: noop,
  searchOpen: false,
  setSearchOpen: noop,
  menuOpen: false,
  setMenuOpen: noop,
  quickView: null,
  setQuickView: noop,
  toasts: [],
  notify: noop,
};

export function useStore() {
  return useContext(StoreContext) ?? fallbackStore;
}

/* ── Orders (demo) ─────────────────────────────────────────── */

export interface OrderRecord {
  id: string;
  createdAt: string;
  email: string;
  shipping: {
    firstName: string;
    lastName: string;
    address: string;
    apartment?: string;
    city: string;
    postalCode: string;
    country: string;
    phone?: string;
  };
  method: { id: string; label: string; eta: string; price: number; days: [number, number] };
  payment: { method: string; detail: string };
  lines: { slug: string; name: string; variant: string; sku: string; qty: number; unit: number; compareAt?: number; total: number }[];
  listSubtotal: number;
  subtotal: number;
  saleSavings: number;
  promotions: { label: string; amount: number }[];
  coupon: { code: string; amount: number; freeShipping: boolean } | null;
  shippingCost: number;
  total: number;
  totalSavings: number;
  giftNote?: string;
}

export function saveOrder(order: OrderRecord) {
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    const list: OrderRecord[] = raw ? JSON.parse(raw) : [];
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...list].slice(0, 20)));
    window.dispatchEvent(new Event("aurelle:storage"));
  } catch {
    /* ignore */
  }
}

export function readOrder(id: string): OrderRecord | null {
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    const list: OrderRecord[] = raw ? JSON.parse(raw) : [];
    const order = list.find((o) => o.id === id) ?? null;
    // Orders saved by an earlier version of the demo lack the pricing breakdown
    return order && Array.isArray(order.promotions) ? order : null;
  } catch {
    return null;
  }
}
