// src/pages/CartPage.jsx
import { useEffect, useMemo, useState } from "react";
import { ADDRESSES_KEY } from "./AccountPage";
import { useT } from "../i18n/translations";
import AddressModal from "../components/AddressModal";
import { safeLocalGet, safeLocalSet } from "../utils/safeStorage";
import { KENYA_ALL_PRODUCTS } from "../data/kenya_products";
import { formatCurrencyAmount, formatCurrencyDisplay, getCurrencyPrefix, parseCurrencyNumber } from "../utils/currency";

function loadAddresses() {
  try {
    const raw = safeLocalGet(ADDRESSES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function parsePrice(value) {
  return parseCurrencyNumber(value);
}

function formatAmount(amount, currency) {
  const language = currency === "KES " ? "ke" : "en";
  return formatCurrencyAmount(amount, language);
}

export default function CartPage({
  cart,
  onUpdateQty,
  onRemove,
  onOpenProduct,
  onContinueShopping,
  onGoAccount,
  onCheckout,
  onAddCart,
  language = "en",
}) {
  const t = useT(language);
  const isSwahili = language === "ke";
  const ui = isSwahili
    ? {
        checkout: "Malipo",
        specialDeals: "Ofa maalum kwako!",
        unlockedDeal: "Ofa imefunguliwa. Ongeza bidhaa hii kwenye kikapu.",
        deliveryFast: "Uwasilishaji ndani ya dakika 10",
        shipmentOf: "Usafirishaji wa bidhaa",
        recommended: "Unaweza pia kupenda",
        nextStep: "Chagua anwani hatua inayofuata",
        selectedAddress: "Anwani iliyochaguliwa",
        quickAdd: "Ongeza",
        viewItem: "Tazama bidhaa",
        noAddress: "Chagua anwani kuendelea",
      }
    : {
        checkout: "Checkout",
        specialDeals: "Special deals for you!",
        unlockedDeal: "Special deal unlocked. Add this item to your cart.",
        deliveryFast: "Delivery in 10 minutes",
        shipmentOf: "Shipment of",
        recommended: "You might also like",
        nextStep: "Select address at next step",
        selectedAddress: "Selected address",
        quickAdd: "Add",
        viewItem: "View item",
        noAddress: "Select an address to continue",
      };

  const getTranslatedName = (name) => {
    if (!name) return "";
    if (t.products?.[name]) return t.products[name];
    const entries = Object.entries(t.products || {}).sort((a, b) => b[0].length - a[0].length);
    for (const [key, val] of entries) {
      if (name.toLowerCase().includes(key.toLowerCase())) return val;
    }
    return name;
  };

  const subtotal = cart.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0);
  const delivery = subtotal > 99 ? 0 : subtotal === 0 ? 0 : 49;
  const total = subtotal + delivery;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const currency = getCurrencyPrefix(language);

  const [addresses, setAddresses] = useState(loadAddresses);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [addressNotice, setAddressNotice] = useState("");

  useEffect(() => {
    const sync = () => setAddresses(loadAddresses());
    window.addEventListener("focus", sync);
    sync();
    return () => window.removeEventListener("focus", sync);
  }, []);

  const persistAddresses = (list) => {
    safeLocalSet(ADDRESSES_KEY, JSON.stringify(list));
    setAddresses(list);
  };

  const handleModalSave = (data) => {
    if (addresses.length >= 5) {
      setAddressNotice("Maximum 5 addresses allowed.");
      return;
    }

    const fullText = `${data.house}, ${data.building ? `${data.building}, ` : ""}${data.area}${data.landmark ? ` (Landmark: ${data.landmark})` : ""}${data.pincode ? ` - ${data.pincode}` : ""}`;
    const newEntry = {
      type: data.type,
      text: fullText,
      details: data,
    };

    const updated = [...addresses, newEntry];
    persistAddresses(updated);
    setSelectedIndex(updated.length - 1);
    setAddressNotice("Address added successfully.");
    setIsModalOpen(false);
  };

  const handleRemoveAddress = (index) => {
    const updated = addresses.filter((_, idx) => idx !== index);
    persistAddresses(updated);
    setAddressNotice("Address removed.");
    if (selectedIndex >= updated.length) setSelectedIndex(Math.max(0, updated.length - 1));
  };

  const selectedAddress = addresses[selectedIndex] || null;

  const cartCategorySet = useMemo(
    () => new Set(cart.map((item) => item._cat).filter(Boolean)),
    [cart]
  );

  const specialDeals = useMemo(() => {
    const cartIds = new Set(cart.map((item) => item._uid || item.name));
    const matches = KENYA_ALL_PRODUCTS.filter((product) => {
      const productId = product._uid || product.name;
      return !cartIds.has(productId) && (product.oldPrice || cartCategorySet.has(product._cat));
    });
    return matches.slice(0, 6);
  }, [cart, cartCategorySet]);

  const recommendedProducts = useMemo(() => {
    const cartIds = new Set(cart.map((item) => item._uid || item.name));
    const matches = KENYA_ALL_PRODUCTS.filter((product) => {
      const productId = product._uid || product.name;
      return !cartIds.has(productId);
    });
    return matches.slice(0, 8);
  }, [cart]);

  const stickyButtonLabel = selectedAddress ? t.cart.checkout : ui.nextStep;

  return (
    <>
      <style>{`
        .cart-page {
          background:
            radial-gradient(circle at top left, rgba(255,204,115,0.12), transparent 24%),
            radial-gradient(circle at top right, rgba(68,196,212,0.12), transparent 26%),
            linear-gradient(180deg, #f6f8fc 0%, #eef4fb 100%);
          min-height: 100vh;
          padding-bottom: 104px;
        }
        .cart-crumb {
          background: rgba(255,255,255,0.82);
          border-bottom: 1px solid var(--border);
          padding: 12px 0;
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
        }
        .cart-crumb-inner {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: var(--body);
        }
        .cart-crumb-back {
          color: #1d5ba0;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .cart-wrap {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 340px;
          gap: 24px;
          margin-top: 24px;
          align-items: start;
        }
        .cart-main-column {
          display: grid;
          gap: 18px;
        }
        .cart-mobile-head {
          display: none;
        }
        .cart-premium-card {
          background: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,251,255,0.98));
          border: 1px solid rgba(148,163,184,0.14);
          border-radius: 26px;
          box-shadow: 0 22px 44px rgba(15,23,42,0.08);
          overflow: hidden;
        }
        .cart-special-head,
        .cart-list-head,
        .cart-address-head,
        .cart-summary-head {
          padding: 22px 24px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .cart-special-head h3,
        .cart-list-head h2,
        .cart-address-head h3,
        .cart-summary-head h3 {
          margin: 0;
          font-family: "Outfit", "Quicksand", sans-serif;
          font-size: 1.06rem;
          font-weight: 800;
          color: var(--navy);
          letter-spacing: -0.02em;
        }
        .cart-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 28px;
          padding: 0 12px;
          border-radius: 999px;
          background: rgba(15,91,215,0.08);
          border: 1px solid rgba(15,91,215,0.12);
          color: #1d5ba0;
          font-size: 0.74rem;
          font-weight: 800;
        }
        .cart-special-rail {
          display: grid;
          grid-auto-flow: column;
          grid-auto-columns: minmax(254px, 72%);
          gap: 14px;
          overflow-x: auto;
          padding: 0 24px 22px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }
        .cart-special-rail::-webkit-scrollbar {
          display: none;
        }
        .cart-special-card {
          border-radius: 24px;
          background: linear-gradient(180deg, #f3ebff 0%, #e7d7ff 100%);
          border: 1px solid rgba(109,40,217,0.12);
          padding: 14px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.55);
        }
        .cart-special-card-inner {
          display: grid;
          grid-template-columns: 74px minmax(0,1fr) auto;
          gap: 12px;
          align-items: center;
          padding: 12px;
          border-radius: 18px;
          background: rgba(255,255,255,0.14);
        }
        .cart-special-thumb {
          width: 74px;
          height: 74px;
          border-radius: 18px;
          background: rgba(15,23,42,0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px;
        }
        .cart-special-thumb img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .cart-special-copy {
          min-width: 0;
        }
        .cart-special-title {
          color: #ffffff;
          font-size: 0.96rem;
          font-weight: 800;
          line-height: 1.34;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .cart-special-qty {
          color: rgba(255,255,255,0.74);
          font-size: 0.8rem;
          margin-top: 4px;
        }
        .cart-special-price {
          margin-top: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .cart-special-price strong {
          color: #fff;
          font-size: 1.05rem;
          font-weight: 800;
        }
        .cart-special-price span {
          color: rgba(255,255,255,0.6);
          font-size: 0.82rem;
          text-decoration: line-through;
        }
        .cart-special-add {
          min-width: 88px;
          height: 46px;
          border-radius: 16px;
          border: 2px solid rgba(29,91,160,0.82);
          background: rgba(15,23,42,0.92);
          color: #9cc8ff;
          font-family: inherit;
          font-size: 1rem;
          font-weight: 800;
          cursor: pointer;
          padding: 0 14px;
        }
        .cart-special-note {
          margin-top: 12px;
          display: flex;
          align-items: center;
          gap: 10px;
          color: rgba(44,17,94,0.88);
          font-size: 0.86rem;
          font-weight: 700;
          line-height: 1.45;
        }
        .cart-special-note i {
          width: 34px;
          height: 34px;
          border-radius: 12px;
          background: rgba(255,255,255,0.88);
          color: #6d28d9;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .cart-delivery-card {
          padding: 18px 20px;
          display: grid;
          grid-template-columns: auto minmax(0,1fr);
          gap: 14px;
          align-items: center;
          border-bottom: 1px solid rgba(148,163,184,0.12);
        }
        .cart-delivery-icon {
          width: 58px;
          height: 58px;
          border-radius: 18px;
          background: linear-gradient(180deg, rgba(15,23,42,0.06), rgba(15,23,42,0.02));
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #1d5ba0;
          font-size: 1.45rem;
          border: 1px solid rgba(148,163,184,0.16);
        }
        .cart-delivery-title {
          color: var(--navy);
          font-family: "Outfit", "Quicksand", sans-serif;
          font-size: clamp(1.05rem, 2vw, 1.25rem);
          font-weight: 800;
          letter-spacing: -0.02em;
        }
        .cart-delivery-sub {
          color: var(--body);
          font-size: 0.92rem;
          margin-top: 4px;
        }
        .cart-list {
          padding: 0;
        }
        .cart-item-row {
          display: grid;
          grid-template-columns: 92px minmax(0, 1fr) auto;
          gap: 16px;
          align-items: start;
          padding: 18px 20px;
          border-top: 1px solid rgba(148,163,184,0.1);
        }
        .cart-item-thumb {
          width: 92px;
          height: 92px;
          border-radius: 18px;
          border: 1px solid rgba(148,163,184,0.12);
          background: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(246,250,255,0.98));
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px;
          cursor: pointer;
        }
        .cart-item-thumb img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .cart-item-content {
          min-width: 0;
        }
        .cart-item-brand {
          color: #1d5ba0;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          font-size: 0.7rem;
          font-weight: 800;
        }
        .cart-item-name {
          margin-top: 6px;
          color: var(--navy);
          font-size: 1.02rem;
          font-weight: 800;
          line-height: 1.34;
          cursor: pointer;
        }
        .cart-item-meta {
          margin-top: 6px;
          color: var(--body);
          font-size: 0.88rem;
        }
        .cart-item-actions {
          margin-top: 12px;
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .cart-item-link {
          background: none;
          border: none;
          border-bottom: 2px dotted rgba(100,116,139,0.55);
          color: var(--body);
          padding: 0;
          font-family: inherit;
          font-size: 0.88rem;
          cursor: pointer;
        }
        .cart-item-side {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
          min-width: 116px;
        }
        .cart-qty-pill {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          min-width: 136px;
          height: 54px;
          border-radius: 18px;
          background: linear-gradient(180deg, #1d5ba0 0%, #174a84 100%);
          color: #fff;
          padding: 0 14px;
          box-shadow: 0 14px 28px rgba(29,91,160,0.22);
        }
        .cart-qty-pill button {
          width: 28px;
          height: 28px;
          border: none;
          background: transparent;
          color: #fff;
          font-size: 1.5rem;
          line-height: 1;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .cart-qty-pill span {
          font-size: 1.05rem;
          font-weight: 800;
        }
        .cart-price-block {
          text-align: right;
          line-height: 1.3;
        }
        .cart-price-block strong {
          color: var(--navy);
          font-size: 1.08rem;
          font-weight: 800;
        }
        .cart-price-block span {
          display: block;
          color: var(--body);
          text-decoration: line-through;
          font-size: 0.86rem;
        }
        .cart-empty {
          padding: 60px 24px;
          text-align: center;
        }
        .cart-empty-icon {
          width: 72px;
          height: 72px;
          margin: 0 auto 16px;
          border-radius: 22px;
          background: rgba(15,91,215,0.08);
          color: #1d5ba0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 1.8rem;
        }
        .cart-empty h3 {
          margin: 0 0 8px;
          color: var(--navy);
          font-family: "Outfit", "Quicksand", sans-serif;
          font-size: 1.2rem;
          font-weight: 800;
        }
        .cart-empty p {
          margin: 0 0 20px;
          color: var(--body);
          font-size: 0.94rem;
        }
        .cart-empty-btn,
        .cart-summary-btn {
          width: 100%;
          min-height: 56px;
          border: none;
          border-radius: 18px;
          background: linear-gradient(180deg, #1d5ba0 0%, #174a84 100%);
          color: #fff;
          font-family: "Outfit", "Quicksand", sans-serif;
          font-size: 1rem;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 18px 32px rgba(29,91,160,0.24);
        }
        .cart-empty-btn {
          max-width: 280px;
        }
        .cart-address-body {
          padding: 0 20px 18px;
        }
        .cart-address-list {
          display: grid;
          gap: 12px;
        }
        .cart-address-item {
          position: relative;
          border: 1px solid rgba(148,163,184,0.14);
          border-radius: 18px;
          padding: 16px;
          background: linear-gradient(180deg, rgba(255,255,255,0.96), rgba(247,250,255,0.98));
          cursor: pointer;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
        }
        .cart-address-item.selected {
          border-color: rgba(15,91,215,0.44);
          box-shadow: 0 14px 28px rgba(15,91,215,0.12);
          transform: translateY(-1px);
        }
        .cart-address-item-top {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .cart-address-icon {
          width: 38px;
          height: 38px;
          border-radius: 14px;
          background: rgba(15,91,215,0.08);
          color: #1d5ba0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .cart-address-copy {
          flex: 1;
          min-width: 0;
        }
        .cart-address-type {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--navy);
          font-size: 0.96rem;
          font-weight: 800;
        }
        .cart-address-text {
          margin-top: 6px;
          color: var(--body);
          font-size: 0.86rem;
          line-height: 1.55;
        }
        .cart-address-meta {
          margin-top: 8px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          color: var(--body);
          font-size: 0.76rem;
        }
        .cart-address-remove {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 28px;
          height: 28px;
          border: none;
          border-radius: 50%;
          background: transparent;
          color: #94a3b8;
          cursor: pointer;
        }
        .cart-address-add {
          width: 100%;
          margin-top: 14px;
          min-height: 50px;
          border-radius: 16px;
          border: 1px dashed rgba(15,91,215,0.34);
          background: rgba(15,91,215,0.04);
          color: #1d5ba0;
          font-family: inherit;
          font-size: 0.92rem;
          font-weight: 800;
          cursor: pointer;
        }
        .cart-summary {
          position: sticky;
          top: 88px;
        }
        .cart-summary-body {
          padding: 0 24px 24px;
        }
        .cart-summary-deliver {
          color: var(--body);
          font-size: 0.84rem;
          line-height: 1.5;
          padding-bottom: 14px;
          border-bottom: 1px solid rgba(148,163,184,0.12);
          margin-bottom: 14px;
        }
        .cart-summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 10px 0;
          color: var(--body);
          font-size: 0.94rem;
        }
        .cart-summary-row strong,
        .cart-summary-row span:last-child {
          color: var(--navy);
          font-weight: 800;
        }
        .cart-summary-row.total {
          padding-top: 16px;
          margin-top: 4px;
          border-top: 1px solid rgba(148,163,184,0.12);
          font-size: 1.02rem;
        }
        .cart-summary-hint {
          margin: 12px 0 16px;
          color: #1d5ba0;
          font-size: 0.82rem;
          font-weight: 700;
        }
        .cart-summary-safe {
          margin-top: 12px;
          color: var(--body);
          font-size: 0.78rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .cart-rec-grid {
          display: grid;
          grid-auto-flow: column;
          grid-auto-columns: minmax(172px, 1fr);
          gap: 14px;
          overflow-x: auto;
          padding: 0 24px 24px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }
        .cart-rec-grid::-webkit-scrollbar {
          display: none;
        }
        .cart-rec-card {
          border-radius: 22px;
          border: 1px solid rgba(148,163,184,0.14);
          background: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(247,250,255,0.98));
          padding: 12px;
          cursor: pointer;
        }
        .cart-rec-thumb {
          position: relative;
          height: 118px;
          border-radius: 18px;
          background: linear-gradient(180deg, #f8fbff 0%, #eff6ff 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px;
        }
        .cart-rec-thumb img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .cart-rec-wish {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(15,23,42,0.72);
          color: #cbd5e1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.86rem;
        }
        .cart-rec-name {
          margin-top: 12px;
          color: var(--navy);
          font-size: 0.92rem;
          font-weight: 800;
          line-height: 1.36;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 2.5em;
        }
        .cart-rec-price {
          margin-top: 8px;
          display: flex;
          align-items: baseline;
          gap: 8px;
          flex-wrap: wrap;
        }
        .cart-rec-price strong {
          color: var(--navy);
          font-size: 1rem;
          font-weight: 800;
        }
        .cart-rec-price span {
          color: var(--body);
          font-size: 0.8rem;
          text-decoration: line-through;
        }
        .cart-rec-btn {
          width: 100%;
          min-height: 40px;
          margin-top: 12px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(135deg, #1d5ba0, #174a84);
          color: #fff;
          font-family: inherit;
          font-size: 0.86rem;
          font-weight: 800;
          cursor: pointer;
        }
        .cart-mobile-sticky {
          display: none;
        }

        body[data-theme="dark"] .cart-page {
          background:
            radial-gradient(circle at top left, rgba(255,204,115,0.06), transparent 24%),
            radial-gradient(circle at top right, rgba(68,196,212,0.08), transparent 26%),
            linear-gradient(180deg, #08111f 0%, #10213a 100%);
        }
        body[data-theme="dark"] .cart-crumb,
        body[data-theme="dark"] .cart-premium-card,
        body[data-theme="dark"] .cart-item-thumb,
        body[data-theme="dark"] .cart-address-item,
        body[data-theme="dark"] .cart-rec-card,
        body[data-theme="dark"] .cart-rec-thumb,
        body[data-theme="dark"] .cart-delivery-icon {
          background: linear-gradient(180deg, rgba(14,24,40,0.98), rgba(18,31,50,0.98));
          border-color: rgba(74,95,130,0.42);
          box-shadow: 0 18px 34px rgba(0,0,0,0.22);
        }
        body[data-theme="dark"] .cart-special-card {
          background: linear-gradient(180deg, rgba(88,53,153,0.96), rgba(70,43,123,0.98));
          border-color: rgba(167,139,250,0.24);
        }
        body[data-theme="dark"] .cart-special-card-inner {
          background: rgba(255,255,255,0.06);
        }
        body[data-theme="dark"] .cart-special-thumb,
        body[data-theme="dark"] .cart-rec-wish {
          background: rgba(8,17,31,0.82);
        }
        body[data-theme="dark"] .cart-special-note {
          color: rgba(240,232,255,0.9);
        }
        body[data-theme="dark"] .cart-special-note i {
          background: rgba(255,255,255,0.9);
        }
        body[data-theme="dark"] .cart-badge,
        body[data-theme="dark"] .cart-address-icon {
          background: rgba(15,91,215,0.16);
          color: #9cc8ff;
        }
        body[data-theme="dark"] .cart-special-head h3,
        body[data-theme="dark"] .cart-list-head h2,
        body[data-theme="dark"] .cart-address-head h3,
        body[data-theme="dark"] .cart-summary-head h3,
        body[data-theme="dark"] .cart-delivery-title,
        body[data-theme="dark"] .cart-item-name,
        body[data-theme="dark"] .cart-price-block strong,
        body[data-theme="dark"] .cart-address-type,
        body[data-theme="dark"] .cart-summary-row strong,
        body[data-theme="dark"] .cart-summary-row span:last-child,
        body[data-theme="dark"] .cart-rec-name,
        body[data-theme="dark"] .cart-rec-price strong,
        body[data-theme="dark"] .cart-empty h3 {
          color: var(--navy);
        }
        body[data-theme="dark"] .cart-item-meta,
        body[data-theme="dark"] .cart-item-link,
        body[data-theme="dark"] .cart-address-text,
        body[data-theme="dark"] .cart-address-meta,
        body[data-theme="dark"] .cart-summary-deliver,
        body[data-theme="dark"] .cart-summary-row,
        body[data-theme="dark"] .cart-summary-safe,
        body[data-theme="dark"] .cart-rec-price span,
        body[data-theme="dark"] .cart-empty p,
        body[data-theme="dark"] .cart-delivery-sub {
          color: var(--body);
        }
        body[data-theme="dark"] .cart-address-item.selected {
          border-color: rgba(156,200,255,0.48);
          box-shadow: 0 14px 28px rgba(15,91,215,0.18);
        }

        @media (max-width: 1024px) {
          .cart-wrap {
            grid-template-columns: 1fr;
          }
          .cart-summary {
            position: static;
          }
        }

        @media (max-width: 768px) {
          .cart-page {
            padding-bottom: 108px;
          }
          .cart-crumb {
            display: none;
          }
          .cart-wrap {
            margin-top: 10px;
            gap: 14px;
          }
          .cart-mobile-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 4px;
          }
          .cart-mobile-head-left {
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 0;
          }
          .cart-mobile-back {
            width: 46px;
            height: 46px;
            border-radius: 50%;
            border: 1px solid rgba(148,163,184,0.18);
            background: rgba(255,255,255,0.16);
            color: var(--navy);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
          }
          .cart-mobile-head h1 {
            margin: 0;
            color: var(--navy);
            font-family: "Outfit", "Quicksand", sans-serif;
            font-size: 1.12rem;
            font-weight: 800;
            letter-spacing: -0.02em;
          }
          .cart-mobile-head-actions {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .cart-mobile-chip {
            min-height: 46px;
            padding: 0 16px;
            border-radius: 999px;
            border: 1px solid rgba(148,163,184,0.18);
            background: rgba(255,255,255,0.16);
            color: var(--navy);
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-size: 0.92rem;
            font-weight: 800;
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
          }
          .cart-special-head,
          .cart-list-head,
          .cart-address-head,
          .cart-summary-head {
            padding: 12px 12px 8px;
          }
          .cart-special-rail,
          .cart-rec-grid {
            padding-left: 12px;
            padding-right: 12px;
          }
          .cart-delivery-card,
          .cart-item-row {
            padding-left: 12px;
            padding-right: 12px;
          }
          .cart-address-body,
          .cart-summary-body {
            padding-left: 12px;
            padding-right: 12px;
          }
          .cart-special-rail {
            grid-auto-columns: minmax(220px, 78%);
          }
          .cart-premium-card {
            border-radius: 18px;
          }
          .cart-special-card {
            border-radius: 16px;
            padding: 9px;
          }
          .cart-special-card-inner {
            grid-template-columns: 56px minmax(0,1fr) auto;
            gap: 8px;
            padding: 9px;
            border-radius: 12px;
          }
          .cart-special-thumb {
            width: 56px;
            height: 56px;
            border-radius: 12px;
            padding: 7px;
          }
          .cart-special-title {
            font-size: 0.8rem;
            line-height: 1.22;
          }
          .cart-special-qty {
            font-size: 0.7rem;
          }
          .cart-special-price strong {
            font-size: 0.88rem;
          }
          .cart-special-add {
            min-width: 66px;
            height: 36px;
            border-radius: 12px;
            font-size: 0.82rem;
            padding: 0 9px;
          }
          .cart-special-note {
            margin-top: 8px;
            font-size: 0.72rem;
          }
          .cart-special-note i {
            width: 24px;
            height: 24px;
            border-radius: 8px;
          }
          .cart-delivery-card {
            padding-top: 12px;
            padding-bottom: 12px;
            gap: 8px;
          }
          .cart-delivery-icon {
            width: 42px;
            height: 42px;
            border-radius: 12px;
            font-size: 1rem;
          }
          .cart-delivery-title {
            font-size: 0.92rem;
          }
          .cart-delivery-sub {
            font-size: 0.76rem;
          }
          .cart-item-row {
            grid-template-columns: 68px minmax(0,1fr);
            gap: 9px;
            padding-top: 12px;
            padding-bottom: 12px;
          }
          .cart-item-thumb {
            width: 68px;
            height: 68px;
            border-radius: 12px;
            padding: 7px;
          }
          .cart-item-brand {
            font-size: 0.58rem;
          }
          .cart-item-name {
            margin-top: 4px;
            font-size: 0.86rem;
            line-height: 1.22;
          }
          .cart-item-meta,
          .cart-item-link {
            font-size: 0.74rem;
          }
          .cart-item-actions {
            margin-top: 6px;
          }
          .cart-item-side {
            grid-column: 2;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            min-width: 0;
            width: 100%;
          }
          .cart-qty-pill {
            min-width: 98px;
            height: 38px;
            border-radius: 12px;
            gap: 6px;
            padding: 0 8px;
          }
          .cart-qty-pill button {
            width: 20px;
            height: 20px;
            font-size: 1rem;
          }
          .cart-qty-pill span {
            font-size: 0.86rem;
          }
          .cart-price-block strong {
            font-size: 0.9rem;
          }
          .cart-price-block span {
            font-size: 0.7rem;
          }
          .cart-summary {
            display: none;
          }
          .cart-mobile-sticky {
            position: fixed;
            left: 14px;
            right: 14px;
            bottom: 10px;
            z-index: 60;
            display: block;
          }
          .cart-mobile-sticky-shell {
            border-radius: 22px;
            padding: 9px;
            background: rgba(18,35,63,0.16);
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
            box-shadow: 0 22px 40px rgba(15,23,42,0.18);
          }
          .cart-mobile-sticky-btn {
            width: 100%;
            min-height: 46px;
            border: none;
            border-radius: 15px;
            background: linear-gradient(180deg, #1d5ba0 0%, #174a84 100%);
            color: #fff;
            font-family: "Outfit", "Quicksand", sans-serif;
            font-size: 0.9rem;
            font-weight: 800;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
          }
          .cart-mobile-sticky-meta {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            color: #fff;
            font-size: 0.74rem;
            margin-bottom: 7px;
            padding: 0 4px;
          }
          .cart-mobile-sticky-meta strong {
            display: block;
            font-size: 0.86rem;
          }
        }

        @media (max-width: 520px) {
          .cart-special-card-inner {
            grid-template-columns: 56px minmax(0,1fr);
          }
          .cart-special-add {
            grid-column: 1 / -1;
            width: 100%;
          }
          .cart-special-thumb {
            width: 56px;
            height: 56px;
          }
          .cart-item-name {
            font-size: 0.88rem;
          }
          .cart-item-side {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
          }
          .cart-price-block {
            text-align: left;
          }
        }
      `}</style>

      <div className="cart-page">
        <div className="container" style={{ paddingTop: 18 }}>
          <div className="cart-mobile-head">
            <div className="cart-mobile-head-left">
              <button type="button" className="cart-mobile-back" onClick={onContinueShopping}>
                <i className="fas fa-chevron-left"></i>
              </button>
              <h1>{ui.checkout}</h1>
            </div>
          </div>

          <div className="cart-crumb">
            <div className="container cart-crumb-inner">
              <span className="cart-crumb-back" onClick={onContinueShopping}>
                <i className="fas fa-arrow-left" style={{ fontSize: 10 }}></i> {t.cart.breadcrumbHome}
              </span>
              <i className="fas fa-chevron-right" style={{ fontSize: 10 }}></i>
              <span style={{ color: "var(--dark)", fontWeight: 700 }}>{ui.checkout}</span>
            </div>
          </div>

          <div className="cart-wrap">
            <div className="cart-main-column">
              {cart.length > 0 && specialDeals.length > 0 && (
                <section className="cart-premium-card">
                  <div className="cart-special-head">
                    <h3>{ui.specialDeals}</h3>
                    <span className="cart-badge">{specialDeals.length}</span>
                  </div>
                  <div className="cart-special-rail">
                    {specialDeals.map((product, index) => (
                      <article key={`${product.name}_${index}`} className="cart-special-card">
                        <div className="cart-special-card-inner">
                          <div className="cart-special-thumb">
                            <img src={product.imageUrl} alt={getTranslatedName(product.name)} loading="lazy" />
                          </div>
                          <div className="cart-special-copy">
                            <div className="cart-special-title">{getTranslatedName(product.name)}</div>
                            <div className="cart-special-qty">{product.quantity || product.brand || "1 pack"}</div>
                            <div className="cart-special-price">
                              <strong>{formatCurrencyDisplay(product.price, language)}</strong>
                              {product.oldPrice ? <span>{formatCurrencyDisplay(product.oldPrice, language)}</span> : null}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="cart-special-add"
                            onClick={() => (onAddCart ? onAddCart(product) : onOpenProduct?.(product))}
                          >
                            {onAddCart ? ui.quickAdd.toUpperCase() : ui.viewItem}
                          </button>
                        </div>
                        <div className="cart-special-note">
                          <i className="fas fa-lock"></i>
                          <span>{ui.unlockedDeal}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              <section className="cart-premium-card">
                <div className="cart-delivery-card">
                  <div className="cart-delivery-icon">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div>
                    <div className="cart-delivery-title">{ui.deliveryFast}</div>
                    <div className="cart-delivery-sub">{ui.shipmentOf} {itemCount} {itemCount === 1 ? t.cart.itemsCount : t.cart.itemsCountPlural}</div>
                  </div>
                </div>

                <div className="cart-list-head">
                  <h2>{t.cart.title}</h2>
                  <span className="cart-badge">{itemCount} {itemCount === 1 ? t.cart.itemsCount : t.cart.itemsCountPlural}</span>
                </div>

                {cart.length === 0 ? (
                  <div className="cart-empty">
                    <div className="cart-empty-icon">
                      <i className="fas fa-basket-shopping"></i>
                    </div>
                    <h3>{t.cart.emptyTitle}</h3>
                    <p>{t.cart.emptyDesc}</p>
                    <button type="button" className="cart-empty-btn" onClick={onContinueShopping}>
                      {t.cart.startShopping}
                    </button>
                  </div>
                ) : (
                  <div className="cart-list">
                    {cart.map((item) => {
                      const lineTotal = parsePrice(item.price) * item.quantity;
                      const translatedName = getTranslatedName(item.name);
                      return (
                        <article key={item._uid} className="cart-item-row">
                          <div className="cart-item-thumb" onClick={() => onOpenProduct?.(item)}>
                            <img src={item.imageUrl} alt={translatedName} loading="lazy" />
                          </div>
                          <div className="cart-item-content">
                            {item.brand ? <div className="cart-item-brand">{item.brand}</div> : null}
                            <div className="cart-item-name" onClick={() => onOpenProduct?.(item)}>{translatedName}</div>
                            <div className="cart-item-meta">{item.quantity || item.brand || t.cart.itemsCount}</div>
                            <div className="cart-item-actions">
                              <button type="button" className="cart-item-link" onClick={() => onRemove(item._uid)}>
                                {t.cart.remove}
                              </button>
                            </div>
                          </div>
                          <div className="cart-item-side">
                            <div className="cart-qty-pill">
                              <button type="button" onClick={() => onUpdateQty(item._uid, item.quantity - 1)}>−</button>
                              <span>{item.quantity}</span>
                              <button type="button" onClick={() => onUpdateQty(item._uid, item.quantity + 1)}>+</button>
                            </div>
                            <div className="cart-price-block">
                              {item.oldPrice ? <span>{formatCurrencyDisplay(item.oldPrice, language)}</span> : null}
                              <strong>{formatAmount(lineTotal, currency)}</strong>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="cart-premium-card">
                <div className="cart-address-head">
                  <h3>{t.cart.deliveryAddress}</h3>
                  {onGoAccount ? (
                    <button type="button" className="cart-item-link" onClick={onGoAccount}>
                      {t.cart.manageProfile}
                    </button>
                  ) : null}
                </div>
                <div className="cart-address-body">
                  {addressNotice && (
                    <div style={{ marginBottom: "14px", padding: "12px 14px", borderRadius: "12px", background: "#eef5ff", border: "1px solid rgba(29, 91, 160, 0.14)", color: "#1d5ba0", fontSize: "0.88rem", fontWeight: 700 }}>
                      {addressNotice}
                    </div>
                  )}
                  {addresses.length === 0 ? (
                    <div className="cart-empty" style={{ padding: "18px 0 6px", textAlign: "left" }}>
                      <p style={{ marginBottom: 0 }}>{t.cart.noAddresses}</p>
                    </div>
                  ) : (
                    <div className="cart-address-list">
                      {addresses.map((addr, index) => (
                        <div
                          key={`${addr.type}_${index}`}
                          className={`cart-address-item${selectedIndex === index ? " selected" : ""}`}
                          onClick={() => setSelectedIndex(index)}
                        >
                          <div className="cart-address-item-top">
                            <div className="cart-address-icon">
                              <i className={addr.type === "Home" ? "fas fa-home" : addr.type === "Work" ? "fas fa-briefcase" : "fas fa-location-dot"}></i>
                            </div>
                            <div className="cart-address-copy">
                              <div className="cart-address-type">
                                <span>{addr.type}</span>
                                {selectedIndex === index ? <i className="fas fa-circle-check" style={{ color: "#1d5ba0" }}></i> : null}
                              </div>
                              <div className="cart-address-text">{addr.text}</div>
                              {addr.details?.receiverName || addr.details?.receiverPhone ? (
                                <div className="cart-address-meta">
                                  {addr.details?.receiverName ? <span><i className="fas fa-user"></i> {addr.details.receiverName}</span> : null}
                                  {addr.details?.receiverPhone ? <span><i className="fas fa-phone"></i> +91 {addr.details.receiverPhone}</span> : null}
                                </div>
                              ) : null}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="cart-address-remove"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleRemoveAddress(index);
                            }}
                          >
                            <i className="fas fa-times"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <AddressModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleModalSave}
                    t={t}
                  />

                  {addresses.length < 5 ? (
                    <button type="button" className="cart-address-add" onClick={() => setIsModalOpen(true)}>
                      <i className="fas fa-plus-circle" style={{ marginRight: 8 }}></i>
                      {t.cart.addNewAddress}
                    </button>
                  ) : null}
                </div>
              </section>

              {recommendedProducts.length > 0 ? (
                <section className="cart-premium-card">
                  <div className="cart-special-head">
                    <h3>{ui.recommended}</h3>
                  </div>
                  <div className="cart-rec-grid">
                    {recommendedProducts.map((product, index) => (
                      <article key={`${product.name}_${index}`} className="cart-rec-card" onClick={() => onOpenProduct?.(product)}>
                        <div className="cart-rec-thumb">
                          <span className="cart-rec-wish"><i className="far fa-heart"></i></span>
                          <img src={product.imageUrl} alt={getTranslatedName(product.name)} loading="lazy" />
                        </div>
                        <div className="cart-rec-name">{getTranslatedName(product.name)}</div>
                        <div className="cart-rec-price">
                          <strong>{formatCurrencyDisplay(product.price, language)}</strong>
                          {product.oldPrice ? <span>{formatCurrencyDisplay(product.oldPrice, language)}</span> : null}
                        </div>
                        <button
                          type="button"
                          className="cart-rec-btn"
                          onClick={(event) => {
                            event.stopPropagation();
                            if (onAddCart) onAddCart(product);
                            else onOpenProduct?.(product);
                          }}
                        >
                          {onAddCart ? ui.quickAdd : ui.viewItem}
                        </button>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <aside className="cart-premium-card cart-summary">
              <div className="cart-summary-head">
                <h3>{t.cart.orderSummary}</h3>
              </div>
              <div className="cart-summary-body">
                {selectedAddress ? (
                  <div className="cart-summary-deliver">
                    <strong>{ui.selectedAddress}:</strong> {selectedAddress.text}
                  </div>
                ) : (
                  <div className="cart-summary-deliver">{ui.noAddress}</div>
                )}

                <div className="cart-summary-row">
                  <span>{t.cart.subtotal} ({itemCount} {itemCount === 1 ? t.cart.itemsCount : t.cart.itemsCountPlural})</span>
                  <span>{formatAmount(subtotal, currency)}</span>
                </div>
                <div className="cart-summary-row">
                  <span>{t.cart.delivery}</span>
                  <span>{delivery === 0 ? t.cart.free : formatAmount(delivery, currency)}</span>
                </div>
                {subtotal > 0 && subtotal <= 99 ? (
                  <div className="cart-summary-hint">
                    {t.cart.addMoreForFree.replace("{amount}", formatAmount(99 - subtotal + 0.01, currency).replace(".00", ""))}
                  </div>
                ) : null}
                <div className="cart-summary-row total">
                  <strong>{t.cart.total}</strong>
                  <span>{formatAmount(total, currency)}</span>
                </div>

                <button
                  type="button"
                  className="cart-summary-btn"
                  disabled={cart.length === 0 || !selectedAddress}
                  onClick={() => onCheckout?.({ address: selectedAddress, total, delivery })}
                >
                  {selectedAddress ? t.cart.checkout : t.cart.selectAddressFirst}
                </button>

                {!selectedAddress && cart.length > 0 ? (
                  <p style={{ fontSize: "0.8rem", color: "#e63946", textAlign: "center", margin: "10px 0 0" }}>
                    {t.cart.addressRequired}
                  </p>
                ) : null}

                <div className="cart-summary-safe">
                  <i className="fas fa-shield-alt" style={{ color: "#1d5ba0" }}></i>
                  <span>{t.cart.securePayments}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>

        <div className="cart-mobile-sticky">
          <div className="cart-mobile-sticky-shell">
            <div className="cart-mobile-sticky-meta">
              <div>
                <strong>{formatAmount(total, currency)}</strong>
              </div>
              <div>{selectedAddress ? selectedAddress.type : ui.noAddress}</div>
            </div>
            <button
              type="button"
              className="cart-mobile-sticky-btn"
              disabled={cart.length === 0 || !selectedAddress}
              onClick={() => onCheckout?.({ address: selectedAddress, total, delivery })}
            >
              <span>{stickyButtonLabel}</span>
              <i className="fas fa-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
