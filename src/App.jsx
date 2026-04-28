// src/App.jsx
import { useState, useEffect, useLayoutEffect, useRef, useCallback, lazy, Suspense } from "react";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import PhoneAuthModal from "./components/PhoneAuthModal";
import PremiumPageLoader from "./components/PremiumPageLoader";
import HomePage from "./pages/HomePage";
import { database, hasFirebaseConfig } from "./firebase";
import { ref, get } from "firebase/database";
import { KENYA_ALL_PRODUCTS } from "./data/kenya_products";
import { getFallbackProductByUid, mergeCategoryProducts } from "./data/catalogFallback";
import { translations } from "./i18n/translations";
import { safeLocalGet, safeLocalRemove, safeLocalSet } from "./utils/safeStorage";
import { applySeo, buildAppPath, buildHistoryState, parseLocationToState } from "./utils/appSeo";

const AccountPage = lazy(() => import("./pages/AccountPage"));
const CategoryPage = lazy(() => import("./pages/CategoryPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const CartPage = lazy(() => import("./pages/CartPage"));
const WishlistPage = lazy(() => import("./pages/WishlistPage"));
const PaymentPage = lazy(() => import("./pages/PaymentPage"));
const OrderSuccessPage = lazy(() => import("./pages/OrderSuccessPage"));
const UnderDevelopmentPage = lazy(() => import("./pages/UnderDevelopmentPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const GenericStaticPage = lazy(() => import("./pages/GenericStaticPage"));
const DEFAULT_ACCOUNT_SECTION = "profile";

function mapFirebaseProducts(category, data) {
  if (!data) return [];
  return Object.values(data).map((product, index) => ({
    ...product,
    _cat: category,
    _index: index,
    _uid: `${category}_${index}`,
  }));
}

function findKenyaProduct(category, uid) {
  return KENYA_ALL_PRODUCTS.find((product) => {
    if (product._uid === uid) return true;
    if (!category) return false;
    return product._cat === category && `${product._cat}_${product._index}` === uid;
  }) || null;
}

function scrollViewportToTop(behavior = "auto") {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, left: 0, behavior });
}

export default function App() {
  const { isAuthenticated, user, login } = useAuth();
  const [bootVisualReady, setBootVisualReady] = useState(false);

  // ── Navigation state ──
  const [page, setPage] = useState("home");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // ── Payment & Order state ──
  const [checkoutData, setCheckoutData] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(safeLocalGet("pb_orders", "[]") || "[]"); } catch { return []; }
  });
  const [accountSection, setAccountSection] = useState("profile");

  // ── Cart & Wishlist ──
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  // ── Cart Toast Panel ──
  const [cartToast, setCartToast] = useState(null); // { product, qty }
  const cartToastTimer = useRef(null);

  // ── Modal ──
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // ── Notifications ──
  const [notifications, setNotifications] = useState(() => {
    try { return JSON.parse(safeLocalGet("pb_notifications", "[]") || "[]"); } catch { return []; }
  });

  const addNotification = (title, message, type = "info") => {
    const newNote = {
      id: Date.now(),
      title,
      message,
      type,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNotifications(prev => {
      const updated = [newNote, ...prev].slice(0, 20);
      safeLocalSet("pb_notifications", JSON.stringify(updated));
      showToast(`${title}: ${message}`);
      return updated;
    });
  };

  const markAllRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    safeLocalSet("pb_notifications", JSON.stringify(updated));
  };

  // ── Language ──
  const [language, setLanguage] = useState(() => safeLocalGet("pb_lang", "en") || "en");
  const [theme, setTheme] = useState(() => {
    const savedTheme = safeLocalGet("pb_theme", "");
    if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  });

  useEffect(() => {
    safeLocalSet("pb_lang", language);
  }, [language]);

  useEffect(() => {
    const timer = window.setTimeout(() => setBootVisualReady(true), 950);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    safeLocalSet("pb_theme", theme);
    document.body.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#08111f" : "#1f5ca1");
  }, [theme]);

  // ── Under-development page ──
  const [underDevLabel, setUnderDevLabel] = useState("");
  const [routeReady, setRouteReady] = useState(false);
  const isInternalChange = useRef(false);

  const loadProductByRoute = useCallback(async (category, uid) => {
    if (!uid) return null;

    if (uid.startsWith("ke_") || language === "ke") {
      return findKenyaProduct(category, uid);
    }

    const resolvedCategory =
      category ||
      (uid.includes("_") ? uid.slice(0, uid.lastIndexOf("_")) : null);

    if (!resolvedCategory || !hasFirebaseConfig || !database) {
      return getFallbackProductByUid(resolvedCategory, uid);
    }

    try {
      const snapshot = await get(ref(database, `categories/${resolvedCategory}`));
      const products = mergeCategoryProducts(
        resolvedCategory,
        mapFirebaseProducts(resolvedCategory, snapshot.val())
      );
      return products.find((product) => product._uid === uid) || getFallbackProductByUid(resolvedCategory, uid);
    } catch (error) {
      console.error("Route product lookup failed:", error);
      return getFallbackProductByUid(resolvedCategory, uid);
    }
  }, [language]);

  const hydrateRoute = useCallback(async (historyState, shouldReplaceHistory = false) => {
    const parsedRoute = historyState?.page
      ? {
          page: historyState.page || "home",
          cat: historyState.cat || null,
          productUid: historyState.prod?._uid || null,
          accSec: historyState.accSec || DEFAULT_ACCOUNT_SECTION,
        }
      : parseLocationToState(window.location.pathname);

    let nextPage = parsedRoute.page || "home";
    let nextCategory = parsedRoute.cat || historyState?.cat || null;
    let nextProduct = historyState?.prod || null;
    let nextAccountSection =
      parsedRoute.accSec ||
      historyState?.accSec ||
      DEFAULT_ACCOUNT_SECTION;

    if (nextPage === "product" && !nextProduct && parsedRoute.productUid) {
      nextProduct = await loadProductByRoute(nextCategory, parsedRoute.productUid);
    }

    if (nextProduct?._cat && !nextCategory) {
      nextCategory = nextProduct._cat;
    }

    if (nextPage === "account" && !isAuthenticated) {
      nextPage = "home";
      nextCategory = null;
      nextProduct = null;
      nextAccountSection = DEFAULT_ACCOUNT_SECTION;
      setIsLoginModalOpen(true);
    }

    if (nextPage === "product" && !nextProduct) {
      nextPage = "home";
      nextCategory = null;
    }

    const nextState = buildHistoryState({
      page: nextPage,
      cat: nextCategory,
      prod: nextProduct,
      accSec: nextAccountSection,
    });
    const nextPath = buildAppPath(nextState);

    isInternalChange.current = true;
    setPage(nextPage);
    setSelectedCategory(nextCategory || null);
    setSelectedProduct(nextProduct || null);
    setAccountSection(nextAccountSection);
    setRouteReady(true);

    if (shouldReplaceHistory || window.location.pathname !== nextPath) {
      window.history.replaceState(nextState, "", nextPath);
    } else if (JSON.stringify(window.history.state) !== JSON.stringify(nextState)) {
      window.history.replaceState(nextState, "", nextPath);
    }

    window.setTimeout(() => {
      isInternalChange.current = false;
    }, 0);
  }, [isAuthenticated, loadProductByRoute]);

  // Reset to the page start immediately on navigation, especially for footer-driven page changes.
  useLayoutEffect(() => {
    scrollViewportToTop();
  }, [page, selectedProduct, selectedCategory, accountSection]);

  // Listen for product-open events fired from ProductDetailPage similar cards
  useEffect(() => {
    const handler = (e) => openProduct(e.detail);
    window.addEventListener("open-product", handler);
    return () => window.removeEventListener("open-product", handler);
  }, []);

  // ── History and URL sync ──
  useEffect(() => {
    let cancelled = false;

    const syncRoute = async (historyState, shouldReplaceHistory = false) => {
      await hydrateRoute(historyState, shouldReplaceHistory);
      if (cancelled) return;
    };

    syncRoute(window.history.state, !window.history.state);

    const handlePopState = (event) => {
      syncRoute(event.state, false);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", handlePopState);
    };
  }, [hydrateRoute]);

  useEffect(() => {
    if (!routeReady || isInternalChange.current) return;

    const nextState = buildHistoryState({
      page,
      cat: selectedCategory,
      prod: selectedProduct,
      accSec: accountSection,
    });
    const nextPath = buildAppPath(nextState);
    const currentPath = `${window.location.pathname}${window.location.search}`;

    if (
      currentPath !== nextPath ||
      JSON.stringify(window.history.state) !== JSON.stringify(nextState)
    ) {
      window.history.pushState(nextState, "", nextPath);
    }
  }, [routeReady, page, selectedCategory, selectedProduct, accountSection]);

  useEffect(() => {
    if (!routeReady) return;

    document.documentElement.lang = language === "ke" ? "sw" : "en";
    applySeo({
      page,
      category: selectedCategory,
      product: selectedProduct,
      language,
      accountSection,
    });
  }, [routeReady, page, selectedCategory, selectedProduct, language, accountSection]);

  useEffect(() => {
    if (!routeReady) return;
    if (page === "account" && !isAuthenticated) {
      setPage("home");
    }
  }, [routeReady, page, isAuthenticated]);

  // Listen for footer under-development link clicks
  useEffect(() => {
    const handler = (e) => {
      setUnderDevLabel(e.detail?.label || "");
      scrollViewportToTop();
      setPage("under-dev");
    };
    window.addEventListener("open-under-dev", handler);
    return () => window.removeEventListener("open-under-dev", handler);
  }, []);

  // Listen for static page navigation from footer
  useEffect(() => {
    const handler = (e) => {
      const targetPage = e.detail?.page;
      if (!targetPage) return;
      scrollViewportToTop();

      if (targetPage === "login") {
        if (!isAuthenticated) setIsLoginModalOpen(true);
        else setPage("account");
      } else if (targetPage === "cart") {
        goCart();
      } else if (targetPage === "wishlist") {
        goWishlist();
      } else if (targetPage === "orders") {
        setAccountSection("orders");
        if (isAuthenticated) setPage("account");
        else setIsLoginModalOpen(true);
      } else if (targetPage === "help") {
        setAccountSection("help");
        if (isAuthenticated) setPage("account");
        else setIsLoginModalOpen(true);
      } else if (targetPage.startsWith("cat:")) {
        const cat = targetPage.replace("cat:", "");
        goCategory(cat);
      } else {
        setPage(targetPage);
      }
    };
    window.addEventListener("footer-navigate", handler);
    return () => window.removeEventListener("footer-navigate", handler);
  }, [isAuthenticated]);

  // ── Navigation helpers ──
  const goHome = () => {
    setPage("home");
    setSelectedCategory(null);
    setSelectedProduct(null);
    window.requestAnimationFrame(() => scrollViewportToTop("smooth"));
  };
  const goCategory = (cat) => { setSelectedCategory(cat); setSelectedProduct(null); setPage("category"); };
  const openProduct = (product) => { setSelectedProduct(product); setPage("product"); };
  const goCart = () => setPage("cart");
  const goWishlist = () => setPage("wishlist");

  const goCheckout = (data) => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    setCheckoutData(data);
    setPage("payment");
  };

  const handlePaymentSuccess = (order) => {
    const newOrder = {
      ...order,
      date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      status: order.method === "cod" ? "Confirmed" : "Processing",
    };
    const updated = [newOrder, ...orders];
    setOrders(updated);
    safeLocalSet("pb_orders", JSON.stringify(updated));
    setOrderData(newOrder);
    setCart([]);
    safeLocalRemove("pb_cart");

    // Add real-time notification
    addNotification(
      "Order Placed!",
      `Your order #${newOrder.id || Date.now().toString().slice(-6)} has been placed successfully.`,
      "success"
    );

    // Mock "Delivered" notification after 30 seconds for demo
    setTimeout(() => {
      addNotification(
        "Order Delivered",
        `Great news! Your order from Prime Basket has been delivered. Enjoy!`,
        "delivery"
      );
    }, 30000);

    setPage("order-success");
  };

  // ── Cart Toast Panel ──
  const showCartToast = useCallback((product, updatedCart) => {
    if (cartToastTimer.current) clearTimeout(cartToastTimer.current);
    const item = updatedCart.find(i => i._uid === product._uid);
    setCartToast({ product, qty: item ? item.quantity : 1 });
    cartToastTimer.current = setTimeout(() => setCartToast(null), 3000);
  }, []);

  // ── Cart helpers ──
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._uid === product._uid);
      let updated;
      if (existing) {
        updated = prev.map((item) => item._uid === product._uid ? { ...item, quantity: item.quantity + 1 } : item);
      } else {
        updated = [...prev, { ...product, quantity: 1 }];
      }
      showCartToast(product, updated);
      return updated;
    });
  };

  const decreaseQuantity = (uid) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._uid === uid);
      if (existing && existing.quantity > 1) {
        return prev.map((item) => item._uid === uid ? { ...item, quantity: item.quantity - 1 } : item);
      }
      return prev.filter((item) => item._uid !== uid);
    });
  };

  const removeFromCart = (uid) => setCart((prev) => prev.filter((i) => i._uid !== uid));

  const updateCartQty = (uid, qty) => {
    if (qty <= 0) removeFromCart(uid);
    else setCart((prev) => prev.map((i) => i._uid === uid ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => { setCart([]); safeLocalRemove("pb_cart"); };

  // ── Wishlist helpers ──
  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.find((item) => item._uid === product._uid);
      if (exists) {
        showToast(translations[language].toasts.removedFromWishlist);
        return prev.filter((item) => item._uid !== product._uid);
      }
      showToast(translations[language].toasts.addedToWishlist);
      return [...prev, product];
    });
  };

  // ── Legacy toast (wishlist/notification messages) ──
  const showToast = (message) => {
    const toast = document.getElementById("simple-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.style.transition = "all 0.3s ease";
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(0)";
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(-50%) translateY(-60px)";
    }, 2200);
  };

  // ── Auth ──
  const handleLoginSuccess = (data) => {
    const userData = data?.user ?? { id: data?.id, name: data?.name || "User", phone: data?.phone || "", email: data?.email || "", role: data?.role || "CUSTOMER" };
    login(userData, { accessToken: data?.accessToken, refreshToken: data?.refreshToken });
    setIsLoginModalOpen(false);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist.length;

  // ── Render current page ──
  const renderPage = () => {

    if (page === "under-dev") {
      return <UnderDevelopmentPage label={underDevLabel} onGoHome={goHome} language={language} />;
    }
    if (page === "about") {
      return <AboutPage language={language} onGoHome={goHome} />;
    }
    if (page === "contact") {
      return <ContactPage language={language} onGoHome={goHome} />;
    }
    if (page === "privacy") {
      return <PrivacyPolicyPage language={language} onGoHome={goHome} />;
    }
    if (page === "terms") {
      return <TermsPage language={language} onGoHome={goHome} />;
    }
    if (page === "faq") {
      return <FAQPage language={language} onGoHome={goHome} />;
    }
    if (page === "delivery") {
      return <GenericStaticPage pageKey="delivery" language={language} onGoHome={goHome} />;
    }
    if (page === "careers") {
      return <GenericStaticPage pageKey="careers" language={language} onGoHome={goHome} />;
    }
    if (page === "vendor") {
      return <GenericStaticPage pageKey="vendor" language={language} onGoHome={goHome} />;
    }
    if (page === "accessibility") {
      return <GenericStaticPage pageKey="accessibility" language={language} onGoHome={goHome} />;
    }
    if (page === "shipping") {
      return <GenericStaticPage pageKey="shipping" language={language} onGoHome={goHome} />;
    }
    if (page === "affiliate") {
      return <GenericStaticPage pageKey="affiliate" language={language} onGoHome={goHome} />;
    }
    if (page === "farm-biz") {
      return <GenericStaticPage pageKey="farm-biz" language={language} onGoHome={goHome} />;
    }
    if (page === "farm-jobs") {
      return <GenericStaticPage pageKey="farm-jobs" language={language} onGoHome={goHome} />;
    }
    if (page === "suppliers") {
      return <GenericStaticPage pageKey="suppliers" language={language} onGoHome={goHome} />;
    }
    if (page === "promotions") {
      return <GenericStaticPage pageKey="promotions" language={language} onGoHome={goHome} />;
    }
    if (page === "compare") {
      return <GenericStaticPage pageKey="compare" language={language} onGoHome={goHome} />;
    }

    if (page === "account" && isAuthenticated) {
      return <AccountPage user={user} onGoHome={goHome} orders={orders} initialSection={accountSection} onSectionChange={setAccountSection} language={language} />;
    }
    if (page === "cart") {
      return (
        <CartPage
          cart={cart}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
          onOpenProduct={openProduct}
          onAddCart={addToCart}
          onContinueShopping={goHome}
          onGoAccount={() => { if (isAuthenticated) setPage("account"); else setIsLoginModalOpen(true); }}
          onCheckout={goCheckout}
          language={language}
        />
      );
    }
    if (page === "wishlist") {
      return (
        <WishlistPage
          wishlist={wishlist}
          cart={cart}
          toggleWishlist={toggleWishlist}
          onAddCart={addToCart}
          onDecreaseCart={decreaseQuantity}
          onOpenProduct={openProduct}
          onContinueShopping={goHome}
          language={language}
        />
      );
    }
    if (page === "payment" && checkoutData) {
      return (
        <PaymentPage
          cart={cart}
          total={checkoutData.total}
          delivery={checkoutData.delivery}
          address={checkoutData.address}
          onBack={goCart}
          onSuccess={handlePaymentSuccess}
          language={language}
        />
      );
    }
    if (page === "order-success" && orderData) {
      return (
        <OrderSuccessPage
          order={orderData}
          onGoHome={goHome}
          onGoOrders={() => {
            setAccountSection("orders");
            if (isAuthenticated) setPage("account");
            else setIsLoginModalOpen(true);
          }}
          language={language}
        />
      );
    }
    if (page === "category") {
      return (
        <CategoryPage
          category={selectedCategory}
          onCategoryChange={goCategory}
          onBack={goHome}
          onAddCart={addToCart}
          onDecreaseCart={decreaseQuantity}
          onOpenProduct={openProduct}
          cart={cart}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          language={language}
        />
      );
    }
    if (page === "product" && selectedProduct) {
      return (
        <ProductDetailPage
          product={selectedProduct}
          onBack={goHome}
          onAddCart={addToCart}
          onDecreaseCart={decreaseQuantity}
          cart={cart}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          onCategorySelect={goCategory}
          onOpenProduct={openProduct}
          language={language}
        />
      );
    }
    if (page === "home") {
      return (
        <HomePage
          onAddCart={addToCart}
          onDecreaseCart={decreaseQuantity}
          onCategorySelect={goCategory}
          onOpenProduct={openProduct}
          cart={cart}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          language={language}
        />
      );
    }

    return (
      <>
        <HomePage
          onAddCart={addToCart}
          onDecreaseCart={decreaseQuantity}
          onCategorySelect={goCategory}
          onOpenProduct={openProduct}
          cart={cart}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          language={language}
        />
      </>
    );
  };

  return (
    <>
      {(!routeReady || !bootVisualReady) ? (
        <PremiumPageLoader fullScreen />
      ) : (
        <Layout
          currentPage={page}
          showFooter={page === "home"}
          cartCount={cartCount}
          wishlistCount={wishlistCount}
          onAccountClick={() => { if (isAuthenticated) setPage("account"); else setIsLoginModalOpen(true); }}
          onCartClick={goCart}
          onWishlistClick={goWishlist}
          isLoggedIn={isAuthenticated}
          user={user}
          onCategorySelect={goCategory}
          onLogoClick={goHome}
          language={language}
          onLanguageChange={setLanguage}
          theme={theme}
          onThemeToggle={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}

          cart={cart}
          wishlist={wishlist}
          onAddToCart={addToCart}
          toggleWishlist={toggleWishlist}
          onRemoveFromCart={removeFromCart}
          onUpdateCartQty={updateCartQty}
          onClearCart={clearCart}
          onOpenProduct={openProduct}
          notifications={notifications}
          markAllRead={markAllRead}
        >
          <Suspense fallback={<PremiumPageLoader />}>
            {renderPage()}
          </Suspense>
        </Layout>
      )}

      {/* ── Zepto-style Cart Preview Panel ── */}
      <div style={{
        position: "fixed", top: "16px", right: "16px",
        transform: cartToast ? "translateY(0)" : "translateY(calc(-100% - 30px))",
        transition: "transform 0.38s cubic-bezier(0.34, 1.3, 0.64, 1)",
        width: "min(320px, 88vw)",
        background: "#fff",
        borderRadius: "14px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        zIndex: 99999,
        overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", gap: "8px",
          padding: "12px 16px 10px",
          borderBottom: "1px solid #f0f0f0",
        }}>
          <i className="fas fa-check-circle" style={{ color: "#2e7d32", fontSize: "18px" }}></i>
          <span style={{ fontWeight: 700, fontSize: "15px", color: "#2e7d32" }}>Added to Cart</span>
        </div>

        {/* Product Row */}
        {cartToast && (() => {
          const p = cartToast.product;
          const name = language === "te" ? (p.nameTe || p.name) : language === "sw" ? (p.nameSw || p.name) : p.name;
          const price = p.offerPrice ?? p.price ?? 0;
          const mrp = p.mrp ?? p.originalPrice ?? null;
          const unit = p.unit || p.weight || "";
          return (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px" }}>
              {/* Image */}
              <div style={{
                width: "64px", height: "64px", flexShrink: 0,
                borderRadius: "8px", border: "1px solid #eee",
                overflow: "hidden", background: "#fafafa",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {p.image || p.imageUrl ? (
                  <img src={p.image || p.imageUrl} alt={name}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                ) : (
                  <i className="fas fa-box" style={{ color: "#ccc", fontSize: "22px" }}></i>
                )}
              </div>
              {/* Details */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontWeight: 600, fontSize: "14px", color: "#1a1a1a",
                  overflow: "hidden", textOverflow: "ellipsis",
                  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
                  lineHeight: 1.35,
                }}>{name}</div>
                {unit && <div style={{ fontSize: "12px", color: "#888", marginTop: "3px" }}>{unit} ×{cartToast.qty}</div>}
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                  <span style={{
                    background: "#2e7d32", color: "#fff",
                    fontWeight: 700, fontSize: "14px",
                    padding: "3px 10px", borderRadius: "6px",
                  }}>₹{price}</span>
                  {mrp && mrp > price && (
                    <span style={{ fontSize: "13px", color: "#aaa", textDecoration: "line-through" }}>₹{mrp}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Go to Cart Button */}
        <div
          onClick={() => { setCartToast(null); goCart(); }}
          style={{
            borderTop: "1px solid #f0f0f0",
            padding: "12px 16px",
            textAlign: "center",
            fontWeight: 700, fontSize: "14px",
            color: "#e91e8c",
            cursor: "pointer",
            userSelect: "none",
            letterSpacing: "0.2px",
          }}
        >
          Go to Cart &nbsp;›
        </div>
      </div>

      {/* Simple toast for wishlist/notification messages */}
      <div id="simple-toast" style={{
        opacity: 0, transform: "translateX(-50%) translateY(-60px)",
        transition: "all 0.3s ease",
        position: "fixed", top: "76px", left: "50%",
        background: "#222", color: "#fff", padding: "9px 18px",
        borderRadius: "8px", fontWeight: 600, fontSize: "13px",
        boxShadow: "0 4px 16px rgba(0,0,0,0.28)", zIndex: 99998,
        whiteSpace: "nowrap", width: "max-content", pointerEvents: "none",
      }} />

      <PhoneAuthModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        language={language}
      />
    </>
  );
}
