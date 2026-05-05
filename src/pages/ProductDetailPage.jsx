// src/pages/ProductDetailPage.jsx
import { useState, useEffect } from "react";
import { database, hasFirebaseConfig } from "../firebase";
import { ref, get } from "firebase/database";
import { useT } from "../i18n/translations";
import { mergeCategoryProducts } from "../data/catalogFallback";

const allCoupons = [
  { code: "ONECARD",  text: "Get 5% off with OneCard"                  },
  { code: "BHIM25",   text: "Upto ₹25 cashback with BHIM app"          },
  { code: "ZAGG20",   text: "20% off with Zagg Rupay Credit Card"       },
  { code: "AMZPAY",   text: "Upto ₹100 cashback with Amazon Pay Later"  },
  { code: "POP10",    text: "Flat ₹10 cashback with POP UPI"            },
  { code: "SBI50",    text: "₹50 cashback with SBI Credit Card"         },
  { code: "HDFC10",   text: "10% instant discount — HDFC Bank Cards"    },
  { code: "AXIS200",  text: "Flat ₹200 off with Axis Bank Debit Card"   },
  { code: "GPAY75",   text: "Upto ₹75 cashback using Google Pay"        },
  { code: "PAYTM30",  text: "Flat ₹30 cashback with Paytm Wallet"       },
];

const RELATED = {
  rice: ["wheat-flour", "pulses", "sugar"],
  oil: ["masala", "chilli-powder", "turmeric-powder"],
  "wheat-flour": ["rice", "pulses", "salt"],
  fruits: ["vegetables", "dairyProducts", "coolDrinks"],
  vegetables: ["fruits", "dairyProducts", "masala"],
  dairyProducts: ["milkPowders", "fruits", "biscuitsAndCookies"],
  chipsAndNamkeens: ["biscuitsAndCookies", "coolDrinks", "instantFood"],
  biscuitsAndCookies: ["chipsAndNamkeens", "coolDrinks", "milkPowders"],
  coolDrinks: ["chipsAndNamkeens", "biscuitsAndCookies", "instantFood"],
  instantFood: ["chipsAndNamkeens", "biscuitsAndCookies", "masala"],
  babyCare: ["oralCare", "bodyCare", "feminineHygiene"],
  oralCare: ["bodyCare", "babyCare", "homeNeeds"],
  bodyCare: ["oralCare", "feminineHygiene", "homeNeeds"],
  feminineHygiene: ["bodyCare", "babyCare", "homeNeeds"],
  homeNeeds: ["oralCare", "bodyCare", "babyCare"],
};

const BADGE_CLS = ["bg-hot", "bg-sale", "bg-new", "bg-best"];
const NAV_H = 88;

export default function ProductDetailPage({ product, onBack, onAddCart, onDecreaseCart, cart = [], wishlist = [], toggleWishlist, language = "en", onCategorySelect, onOpenProduct }) {
  const t = useT(language);
  const [similar, setSimilar]               = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(true);
  const [showAllCoupons, setShowAllCoupons] = useState(false);
  const [shareMsg, setShareMsg]             = useState("");
  const [activeThumb, setActiveThumb]       = useState(0);
  const [copiedCode, setCopiedCode]         = useState("");
  const [tab, setTab]                       = useState("highlights");

  const inCart   = cart.find((c) => c._uid === product._uid);
  const qty      = inCart ? inCart.quantity : 0;
  const isWished = wishlist.some((w) => w._uid === product._uid);
  const displayed = showAllCoupons ? allCoupons : allCoupons.slice(0, 5);

  const getTranslatedName = (name) => {
    if (!name) return "";
    if (t.products?.[name]) return t.products[name];
    const entries = Object.entries(t.products || {}).sort((a, b) => b[0].length - a[0].length);
    for (const [key, val] of entries) {
      if (name.toLowerCase().includes(key.toLowerCase())) return val;
    }
    return name;
  };

  const translatedName = getTranslatedName(product.name);
  const deliveryText = product.delivery || "Free Delivery";
  const unitLabel = product.standard || product.unit || product.quantity || "1 unit";
  const stockInfo = product.inStock === false
    ? { text: t.product.outOfStock, klass: "outofstock", disabled: true }
    : product.stock != null && product.stock <= 3
      ? { text: `Only ${product.stock} left`, klass: "warning", disabled: false }
      : { text: t.product.inStock || "In Stock", klass: "instock", disabled: false };

  const discountPct = (() => {
    const old = parseFloat(String(product.oldPrice || "").replace(/[^0-9.]/g, ""));
    const cur = parseFloat(String(product.price    || "").replace(/[^0-9.]/g, ""));
    return old && cur && old > cur ? Math.round(((old - cur) / old) * 100) : null;
  })();

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [product._uid]);

  useEffect(() => {
    setLoadingSimilar(true);
    const relCats = RELATED[product._cat] || ["fruits", "vegetables", "dairyProducts"];

    if (!hasFirebaseConfig || !database) {
      setSimilar(relCats.flatMap((cat) => mergeCategoryProducts(cat)).slice(0, 10));
      setLoadingSimilar(false);
      return;
    }
    Promise.all(
      relCats.map((cat) =>
        get(ref(database, "categories/" + cat)).then((snap) => {
          const v = snap.val();
          const liveProducts = v
            ? Object.values(v).slice(0, 4).map((p, i) => ({
                ...p, _cat: cat, _index: i, _uid: `${cat}_${i}`,
              }))
            : [];
          return mergeCategoryProducts(cat, liveProducts).slice(0, 4);
        })
      )
    )
      .then((res) => { setSimilar(res.flat().slice(0, 10)); setLoadingSimilar(false); })
      .catch(() => {
        setSimilar(relCats.flatMap((cat) => mergeCategoryProducts(cat)).slice(0, 10));
        setLoadingSimilar(false);
      });
  }, [product._uid]);

  const handleShare = async () => {
    const text = `${translatedName} - ${product.price} on Prime Basket!`;
    const url = typeof window !== "undefined" ? window.location.href : undefined;
    try {
      if (navigator.share) await navigator.share({ title: translatedName, text, url });
      else { await navigator.clipboard.writeText(text); setShareMsg("Copied!"); setTimeout(() => setShareMsg(""), 2000); }
    } catch { /**/ }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedCode(code); setTimeout(() => setCopiedCode(""), 2000);
  };

  return (
    <>
      <style>{`
        .pdp { --pdp-surface:#fff; --pdp-surface-soft:#fafbff; --pdp-surface-muted:#f3f6fb; background: var(--bg); min-height: 100vh; padding-bottom: 60px; }
        .pdp-crumb { background:#fff; border-bottom:1px solid var(--border); padding:11px 0; }
        .pdp-crumb-inner { display:flex; align-items:center; gap:8px; font-size:13px; color:var(--body); }
        .pdp-crumb-back { display:flex; align-items:center; gap:5px; color:#1d5ba0; font-weight:700; cursor:pointer; }
        .pdp-crumb-back:hover { text-decoration:underline; }
        .pdp-crumb-sep { font-size:10px; }
        .pdp-crumb-cat { color:#1d5ba0; font-weight:600; cursor:pointer; text-transform:capitalize; }
        .pdp-crumb-cat:hover { text-decoration:underline; }
        .pdp-crumb-name { color:var(--dark); font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:300px; }

        .pdp-body { display:grid; grid-template-columns:500px 1fr; gap:28px; align-items:start; padding:28px 0 0; }
        .pdp-left { position:sticky; top:${NAV_H}px; display:flex; gap:12px; align-self:start; min-width:0; }
        .pdp-thumbs { display:flex; flex-direction:column; gap:10px; min-width:0; }
        .pdp-thumb { width:62px; height:62px; border-radius:10px; border:2px solid var(--border); background:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; padding:5px; transition:.2s; overflow:hidden; flex-shrink:0; }
        .pdp-thumb:hover, .pdp-thumb.active { border-color:#1d5ba0; box-shadow:0 0 0 3px rgba(29,91,160,.12); }
        .pdp-thumb img { max-width:100%; max-height:100%; object-fit:contain; }

        .pdp-imgcard { flex:1; background:#fff; border:1px solid var(--border); border-radius:14px; padding:20px 20px 16px; display:flex; flex-direction:column; align-items:stretch; min-height:520px; position:relative; overflow:hidden; }
        .pdp-img-zone { flex:1; display:flex; align-items:center; justify-content:center; padding:40px 10px; }
        .pdp-disc-badge { position:absolute; top:14px; left:14px; background:var(--red); color:#fff; font-size:11px; font-weight:800; padding:4px 10px; border-radius:4px 10px 4px 10px; z-index:2; }
        .pdp-icon-col { position:absolute; top:14px; right:14px; display:flex; flex-direction:column; gap:8px; z-index:2; }
        .pdp-icon-btn { width:36px; height:36px; border-radius:50%; background:#fff; border:1px solid var(--border); display:flex; align-items:center; justify-content:center; cursor:pointer; color:#1d5ba0; font-size:14px; box-shadow:0 2px 8px rgba(0,0,0,.07); transition:.2s; }
        .pdp-icon-btn:hover { background:#1d5ba0; color:#fff; border-color:#1d5ba0; }
        .pdp-icon-btn.wished { background:var(--red); color:#fff; border-color:var(--red); }
        .pdp-share-toast { position:absolute; top:14px; left:50%; transform:translateX(-50%); background:#1d5ba0; color:#fff; font-size:12px; font-weight:700; padding:5px 14px; border-radius:8px; white-space:nowrap; z-index:10; }
        .pdp-bigimg { max-height:320px; max-width:100%; object-fit:contain; display:block; transition:transform .35s; }
        .pdp-imgcard:hover .pdp-bigimg { transform:scale(1.04); }
        .pdp-add-btn { width:100%; background:#1d5ba0; color:#fff; border:none; border-radius:8px; padding:12px 0; font-size:14px; font-weight:700; cursor:pointer; font-family:inherit; display:flex; align-items:center; justify-content:center; gap:8px; transition:.2s; margin-top:auto; }
        .pdp-add-btn:hover { background:#174d8a; }
        .pdp-add-btn.added { background:#16a34a; }
        .pdp-add-btn.added:hover { background:#15803d; }
        .pdp-add-btn[disabled] { opacity:.55; cursor:not-allowed; background:#94a3b8; box-shadow:none; }
        .pdp-qty-inline { display:flex; align-items:center; justify-content:space-between; background:var(--green); border-radius:8px; padding:6px 12px; height:46px; color:#fff; font-weight:700; margin-top:auto; width:100%; }
        .pdp-qty-inline button { background:transparent; border:none; color:#fff; font-size:24px; cursor:pointer; width:40px; line-height:1; }

        .pdp-right { display:flex; flex-direction:column; gap:20px; }
        .pdp-infocard { background:#fff; border:1px solid var(--border); border-radius:14px; padding:26px 28px; box-shadow:var(--shadow); }
        .pdp-cat-tag { font-size:10px; font-weight:800; letter-spacing:1px; text-transform:uppercase; color:#1d5ba0; background:#e8f0fb; padding:3px 10px; border-radius:20px; display:inline-block; margin-bottom:12px; }
        .pdp-pname { font-size:22px; font-weight:800; color:var(--dark); line-height:1.3; margin:0 0 12px; font-family:'Quicksand',sans-serif; }
        .pdp-meta { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:16px; }
        .pdp-by { font-size:13px; color:var(--body); }
        .pdp-by strong { color:#1d5ba0; font-weight:700; }
        .pdp-star { display:inline-flex; align-items:center; gap:5px; background:var(--bg); border:1px solid var(--border); border-radius:20px; padding:3px 10px; font-size:12px; font-weight:700; color:var(--dark); }
        .pdp-star span { color:var(--body); font-weight:400; }
        .pdp-detail-row { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:18px; }
        .pdp-detail-pill { display:inline-flex; align-items:center; gap:8px; background:#f8faff; border:1px solid var(--border); border-radius:999px; padding:8px 12px; font-size:12px; font-weight:700; color:var(--dark); }
        .pdp-detail-pill i { width:16px; display:inline-flex; align-items:center; justify-content:center; font-size:12px; color:#1d5ba0; }
        .pdp-detail-pill.instock { color:#166534; background:#dcfce7; border-color:#bbf7d0; }
        .pdp-detail-pill.warning { color:#92400e; background:#fef3c7; border-color:#fde68a; }
        .pdp-detail-pill.outofstock { color:#b91c1c; background:#fee2e2; border-color:#fecaca; }
        .pdp-prices { display:flex; align-items:baseline; gap:10px; margin-bottom:4px; flex-wrap:wrap; }
        .pdp-price { font-size:30px; font-weight:800; color:#1d5ba0; font-family:'Quicksand',sans-serif; }
        .pdp-oldprice { font-size:17px; color:var(--body); text-decoration:line-through; }
        .pdp-savepill { font-size:12px; font-weight:700; color:#16a34a; background:#dcfce7; padding:2px 9px; border-radius:20px; align-self:center; }
        .pdp-taxnote { font-size:11px; color:var(--body); margin-bottom:18px; }
        .pdp-pills { display:flex; gap:7px; flex-wrap:wrap; margin-bottom:20px; }
        .pdp-pill { display:inline-flex; align-items:center; gap:5px; background:var(--bg); border:1px solid var(--border); border-radius:20px; padding:5px 11px; font-size:11px; font-weight:700; color:#1d5ba0; }
        .pdp-pill i { font-size:10px; }
        .pdp-divider { border:none; border-top:1px solid var(--border); margin:0 0 18px; }

        .pdp-coup-head { font-size:14px; font-weight:800; color:var(--dark); margin:0 0 12px; font-family:'Quicksand',sans-serif; display:flex; align-items:center; gap:7px; }
        .pdp-coup-item { display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px solid var(--bg); cursor:pointer; }
        .pdp-coup-item:last-of-type { border-bottom:none; }
        .pdp-coup-item:hover .pdp-coup-code { background:#1d5ba0; color:#fff; border-color:#1d5ba0; border-style:solid; }
        .pdp-coup-code { font-size:10px; font-weight:800; border:1.5px dashed #1d5ba0; color:#1d5ba0; padding:3px 8px; border-radius:5px; white-space:nowrap; letter-spacing:.6px; transition:.2s; flex-shrink:0; min-width:70px; text-align:center; }
        .pdp-coup-code.copied { background:#16a34a; color:#fff; border-color:#16a34a; border-style:solid; }
        .pdp-coup-text { font-size:13px; color:var(--body); flex:1; line-height:1.4; }
        .pdp-coup-arrow { font-size:9px; color:var(--red); flex-shrink:0; }
        .pdp-coup-more { background:none; border:none; color:var(--red); font-size:12px; font-weight:700; cursor:pointer; padding:8px 0 0; font-family:inherit; display:block; }

        .pdp-bcard { background:#fff; border:1px solid var(--border); border-radius:14px; padding:22px 26px; box-shadow:var(--shadow); }
        .pdp-bcard-title { font-size:15px; font-weight:800; color:var(--dark); margin:0 0 16px; font-family:'Quicksand',sans-serif; padding-bottom:10px; border-bottom:2px solid #1d5ba0; }
        .pdp-trow { display:grid; grid-template-columns:130px 1fr; gap:10px; padding:10px 0; border-bottom:1px solid var(--bg); font-size:13px; }
        .pdp-trow:last-child { border-bottom:none; }
        .pdp-tlabel { color:var(--body); }
        .pdp-tvalue { color:var(--dark); font-weight:600; text-transform:capitalize; }
        .pdp-tlink { color:#1d5ba0; font-weight:600; }
        .pdp-desc { font-size:13px; color:var(--body); line-height:1.7; margin-bottom:14px; }

        .pdp-below { display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-top:20px; }
        .pdp-similar { margin-top:44px; }
        .pdp-tabs-strip { display:flex; gap:40px; border-bottom:2px solid #eee; margin-bottom:25px; }
        .pdp-tab-panel { background:var(--pdp-surface); border-radius:14px; padding:32px; box-shadow:0 4px 20px rgba(0,0,0,0.05); }

        body[data-theme="dark"] .pdp {
          --pdp-surface: linear-gradient(180deg, rgba(14,24,40,0.98), rgba(18,31,50,0.98));
          --pdp-surface-soft: rgba(15,91,215,0.08);
          --pdp-surface-muted: rgba(15,24,39,0.94);
        }
        body[data-theme="dark"] .pdp-crumb,
        body[data-theme="dark"] .pdp-thumb,
        body[data-theme="dark"] .pdp-imgcard,
        body[data-theme="dark"] .pdp-infocard,
        body[data-theme="dark"] .pdp-bcard,
        body[data-theme="dark"] .pdp-tab-panel {
          background: var(--pdp-surface);
          border-color: var(--border);
          color: var(--dark);
        }
        body[data-theme="dark"] .pdp-icon-btn {
          background: rgba(15,24,39,0.96);
          border-color: var(--border);
          color: #9cc8ff;
        }
        body[data-theme="dark"] .pdp-cat-tag {
          background: rgba(15,91,215,0.14);
          color: #9cc8ff;
        }
        body[data-theme="dark"] .pdp-star,
        body[data-theme="dark"] .pdp-pill {
          background: rgba(15,91,215,0.08);
        }
        body[data-theme="dark"] .pdp-savepill {
          background: rgba(34,197,94,0.16);
          color: #86efac;
        }
        body[data-theme="dark"] .pdp-coup-code {
          color: #9cc8ff;
          border-color: #60a5fa;
        }
        body[data-theme="dark"] .pdp-tabs-strip {
          border-bottom-color: rgba(74,95,130,0.3);
        }

        @media(max-width:1100px) { .pdp-body { grid-template-columns:420px 1fr; } .pdp-below { grid-template-columns:1fr; } }
        @media(max-width:900px) {
          .pdp-body { grid-template-columns:1fr; }
          .pdp-left { position:static; flex-direction:column; }
          .pdp-thumbs { flex-direction:row; overflow-x:auto; padding-bottom:4px; order:2; width:100%; }
          .pdp-thumb { flex-shrink:0; }
          .pdp-imgcard { width:100%; min-height:360px; }
          .pdp-bigimg { max-height:260px; }
          .pdp-below { grid-template-columns:1fr; }
          .products-grid { grid-template-columns:repeat(2,1fr) !important; }
        }
        @media(max-width:640px) {
          .pdp-left {
            gap: 10px;
          }
          .pdp-imgcard {
            min-height: 320px;
            padding: 16px 16px 14px;
          }
          .pdp-img-zone {
            padding: 28px 8px;
          }
          .pdp-bigimg {
            max-height: 220px;
          }
          .pdp-infocard,
          .pdp-bcard {
            padding: 20px 18px;
          }
          .pdp-pname {
            font-size: 18px;
          }
          .pdp-prices {
            align-items: flex-start;
          }
          .pdp-price {
            font-size: 24px;
          }
          .pdp-trow {
            grid-template-columns: 1fr;
            gap: 4px;
          }
          .pdp-coup-item {
            align-items: flex-start;
          }
          .pdp-coup-code {
            min-width: 64px;
          }
          .pdp-qty-inline {
            padding: 6px 10px;
            height: 42px;
          }
          .pdp-qty-inline button {
            width: 34px;
            font-size: 21px;
          }
          .pdp-add-btn {
            font-size: 13px;
            padding: 11px 0;
          }
          .pdp-tabs-strip {
            gap: 20px;
            overflow-x: auto;
          }
          .pdp-tab-panel {
            padding: 20px 18px;
          }
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
      `}</style>

      <div className="pdp">
        <div className="pdp-crumb">
          <div className="container pdp-crumb-inner">
            <span className="pdp-crumb-back" onClick={onBack}>
              <i className="fas fa-arrow-left" style={{ fontSize: 10 }}></i> {t.cart.breadcrumbHome}
            </span>
            <i className="fas fa-chevron-right pdp-crumb-sep"></i>
            <span className="pdp-crumb-cat" onClick={() => onCategorySelect && onCategorySelect(product._cat)}>{t.categories?.[product._cat.replace("-", "")] || product._cat}</span>
            <i className="fas fa-chevron-right pdp-crumb-sep"></i>
            <span className="pdp-crumb-name">{translatedName}</span>
          </div>
        </div>

        <div className="container">
          <div className="pdp-body">
            <div className="pdp-left">
              <div className="pdp-thumbs">
                {[0,1,2,3,4].map((i) => (
                  <div key={i} className={`pdp-thumb${activeThumb === i ? " active" : ""}`} onClick={() => setActiveThumb(i)}>
                    <img src={product.imageUrl} alt="" />
                  </div>
                ))}
              </div>

              <div className="pdp-imgcard">
                {discountPct && <div className="pdp-disc-badge">-{discountPct}% {t.badges?.sale || "Sale"}</div>}
                <div className="pdp-icon-col">
                  <button className="pdp-icon-btn" onClick={handleShare} title="Share">
                    <i className="fas fa-share-alt"></i>
                  </button>
                  <button
                    className={`pdp-icon-btn${isWished ? " wished" : ""}`}
                    onClick={(e) => { e.stopPropagation(); toggleWishlist && toggleWishlist(product); }}
                    title={isWished ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <i className={isWished ? "fas fa-heart" : "far fa-heart"}></i>
                  </button>
                </div>
                {shareMsg && <div className="pdp-share-toast">{shareMsg}</div>}
                <div className="pdp-img-zone">
                  <img src={product.imageUrl} alt={translatedName} className="pdp-bigimg" />
                </div>
                {qty > 0 ? (
                  <div className="pdp-qty-inline">
                    <button onClick={() => onDecreaseCart && onDecreaseCart(product._uid)}>
                      -
                    </button>
                    <span style={{ fontSize: "16px" }}>{qty}</span>
                    <button onClick={() => onAddCart && onAddCart(product)}>
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    className="pdp-add-btn"
                    disabled={stockInfo.disabled}
                    onClick={() => onAddCart && onAddCart(product)}
                  >
                    <i className="fas fa-basket-shopping"></i> {stockInfo.disabled ? (t.product.unavailable || "Unavailable") : `${t.home.add} ${t.header.cart}`}
                  </button>
                )}
              </div>
            </div>

            <div className="pdp-right">
              <div className="pdp-infocard">
                <span
                  className="pdp-cat-tag"
                  style={{ cursor: "pointer" }}
                  onClick={() => onCategorySelect && onCategorySelect(product._cat)}
                >
                  {t.categories?.[product._cat.replace("-", "")] || product._cat}
                </span>
                <h1 className="pdp-pname">{translatedName}</h1>
                <div className="pdp-meta">
                  {product.brand && (
                    <span className="pdp-by">{t.product.by} <strong>{product.brand}</strong></span>
                  )}
                  {product.stars && (
                    <span className="pdp-star">
                      ⭐ {product.stars}
                      {product.reviews && <span>({product.reviews} {t.product.reviews})</span>}
                    </span>
                  )}
                </div>
                <div className="pdp-detail-row">
                  <span className="pdp-detail-pill">
                    <i className="fas fa-truck"></i> {deliveryText}
                  </span>
                  <span className="pdp-detail-pill">
                    <i className="fas fa-weight-hanging"></i> {unitLabel}
                  </span>
                  <span className={`pdp-detail-pill ${stockInfo.klass}`}>
                    <i className="fas fa-check-circle"></i> {stockInfo.text}
                  </span>
                </div>
                <div className="pdp-prices">
                  <span className="pdp-price">
                    {language === "ke" ? String(product.price || "").replace("₹", "KES ") : product.price}
                  </span>
                  {product.oldPrice && (
                    <span className="pdp-oldprice">
                      {language === "ke" ? String(product.oldPrice || "").replace("₹", "KES ") : product.oldPrice}
                    </span>
                  )}
                  {discountPct && <span className="pdp-savepill">{discountPct}% off</span>}
                </div>
                <p className="pdp-taxnote">{t.product.inclusiveTaxes}</p>

                <div className="pdp-pills">
                  {[
                    { icon: "fa-truck",      text: "Free Delivery" },
                    { icon: "fa-undo-alt",   text: "Easy Returns"  },
                    { icon: "fa-shield-alt", text: "100% Genuine"  },
                    { icon: "fa-bolt",       text: "Fast Dispatch" },
                  ].map((b, i) => (
                    <span key={i} className="pdp-pill">
                      <i className={`fas ${b.icon}`}></i> {b.text}
                    </span>
                  ))}
                </div>
                <hr className="pdp-divider" />
                <p className="pdp-coup-head">
                  <i className="fas fa-tag" style={{ color: "#1d5ba0" }}></i>
                  {t.product.coupons}
                </p>
                {displayed.map((c, i) => (
                  <div key={i} className="pdp-coup-item" onClick={() => copyCode(c.code)}>
                    <span className={`pdp-coup-code${copiedCode === c.code ? " copied" : ""}`}>
                      {copiedCode === c.code ? "✓ Copied" : c.code}
                    </span>
                    <span className="pdp-coup-text">{c.text}</span>
                    <i className="fas fa-chevron-right pdp-coup-arrow"></i>
                  </div>
                ))}
                <button className="pdp-coup-more" onClick={() => setShowAllCoupons(!showAllCoupons)}>
                  {showAllCoupons ? `▲ ${t.product.showLess}` : `+ ${allCoupons.length - 5} ${t.product.showMore}`}
                </button>
              </div>
            </div>
          </div>

          <div className="pdp-tabs-section" style={{ marginTop: 40 }}>
              <div className="pdp-tabs-strip">
                {["highlights", "information"].map((tkey) => (
                  <button
                    key={tkey}
                    onClick={() => setTab(tkey)}
                    style={{
                      background: "none", border: "none", padding: "12px 0",
                      fontSize: 18, fontWeight: 800, cursor: "pointer",
                      color: tab === tkey ? "#1d5ba0" : "var(--body)",
                      borderBottom: tab === tkey ? "3px solid #1d5ba0" : "3px solid transparent",
                      fontFamily: "'Quicksand', sans-serif",
                      transition: ".2s"
                    }}
                  >
                    {tkey === "highlights" ? t.product.highlights : t.product.information}
                  </button>
                ))}
              </div>

              <div className="pdp-tab-panel">
                {tab === "highlights" && (
                  <div className="pdp-bcard" style={{ border: "none", boxShadow: "none", padding: 0 }}>
                    {[
                      { label: t.product.brand,     value: product.brand || "—" },
                      { label: t.product.category,  value: t.categories?.[product._cat.replace("-", "")] || product._cat },
                      { label: t.home.price,        value: product.price },
                      { label: t.product.packaging, value: t.product.standard },
                      { label: t.product.country,   value: "Kenya" },
                    ].map((row, i) => (
                      <div key={i} className="pdp-trow" style={{ gridTemplateColumns: "200px 1fr", padding: "14px 0" }}>
                        <span className="pdp-tlabel" style={{ fontSize: 14 }}>{row.label}</span>
                        <span className="pdp-tvalue" style={{ fontSize: 14 }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "information" && (
                  <div className="pdp-bcard" style={{ border: "none", boxShadow: "none", padding: 0 }}>
                    <p className="pdp-desc" style={{ fontSize: 15, marginBottom: 20 }}>
                      <strong>{translatedName}</strong> {t.product.by} {product.brand || "Prime Basket"} is a quality
                      product in the <span style={{ textTransform: "capitalize" }}>{t.categories?.[product._cat.replace("-", "")] || product._cat}</span> category.
                    </p>
                    <p className="pdp-desc" style={{ fontSize: 13, color: "var(--body)" }}>
                      <strong>{t.product.disclaimer}</strong>
                    </p>
                    {[
                      { label: t.product.customerCare, value: "support@primebasket.com", link: true },
                      { label: t.product.seller,        value: "Prime Basket Retail Ltd." },
                      { label: t.product.shelfLife,    value: "Check product label" },
                    ].map((row, i) => (
                      <div key={i} className="pdp-trow" style={{ gridTemplateColumns: "200px 1fr", padding: "14px 0" }}>
                        <span className="pdp-tlabel" style={{ fontSize: 14 }}>{row.label}</span>
                        <span className={row.link ? "pdp-tlink" : "pdp-tvalue"} style={{ fontSize: 14 }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          <div className="pdp-similar products-section" style={{ paddingTop: 0 }}>
            <div className="sec-header">
              <div className="sec-title">{t.home.popular}</div>
            </div>
            {loadingSimilar ? (
              <div className="products-grid" style={{ gridTemplateColumns: "repeat(5,1fr)" }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="premium-product-skeleton premium-skeleton-surface" aria-hidden="true">
                    <div className="premium-skeleton-media"></div>
                    <div className="premium-skeleton-body">
                      <span className="premium-skeleton-pill"></span>
                      <span className="premium-skeleton-line premium-skeleton-line-lg"></span>
                      <span className="premium-skeleton-line premium-skeleton-line-md"></span>
                      <span className="premium-skeleton-line premium-skeleton-line-sm"></span>
                      <div className="premium-skeleton-price-row">
                        <span className="premium-skeleton-price"></span>
                        <span className="premium-skeleton-price-muted"></span>
                      </div>
                      <span className="premium-skeleton-cta"></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : similar.length > 0 ? (
              <div className="products-grid" style={{ gridTemplateColumns: "repeat(5,1fr)" }}>
                {similar.map((item, i) => {
                  const simInCart = cart.find((c) => c._uid === item._uid);
                  const simQty   = simInCart ? simInCart.quantity : 0;
                  const simWish  = wishlist.some((w) => w._uid === item._uid);
                  const simTranslatedName = getTranslatedName(item.name);
                  return (
                    <div
                      key={item._uid}
                      className="pcard"
                      style={{ cursor: "pointer" }}
                      onClick={() => window.dispatchEvent(new CustomEvent("open-product", { detail: item }))}
                    >
                      <span className={`pbadge ${BADGE_CLS[i % BADGE_CLS.length]}`}>
                        {t.badges?.[item.badge?.toLowerCase()] || item.badge || t.badges?.sale || "Sale"}
                      </span>
                      <button
                        className="pwish"
                        style={simWish ? { opacity: 1, background: "var(--red)", color: "#fff" } : {}}
                        onClick={(e) => { e.stopPropagation(); toggleWishlist && toggleWishlist(item); }}
                      >
                        <i className={simWish ? "fas fa-heart" : "far fa-heart"}></i>
                      </button>
                      <div className="pimg"><img src={item.imageUrl} alt={simTranslatedName} loading="lazy" /></div>
                      <div className="pbrand">{item.brand}</div>
                      <div className="pname">{simTranslatedName}</div>
                      {item.stars && (
                        <div className="pstars">⭐ {item.stars} {item.reviews && <span>({item.reviews})</span>}</div>
                      )}
                      <div className="pprice">
                        <span className="pnew">
                          {language === "ke" ? String(item.price || "").replace("₹", "KES ") : item.price}
                        </span>
                        {item.oldPrice && (
                          <span className="pold">
                            {language === "ke" ? String(item.oldPrice || "").replace("₹", "KES ") : item.oldPrice}
                          </span>
                        )}
                      </div>
                      <div className="p-action-row" onClick={(e) => e.stopPropagation()}>
                        {simQty > 0 ? (
                          <div className="qty-control" style={{
                            display: "flex", alignItems: "center", justifyContent: "space-between",
                            background: "var(--green)", borderRadius: "8px", padding: "4px 8px",
                            marginTop: "8px", height: "38px", color: "white", fontWeight: 700
                          }}>
                            <button onClick={() => onDecreaseCart && onDecreaseCart(item._uid)}
                              style={{ background: "transparent", border: "none", color: "white", fontSize: "18px", cursor: "pointer", width: "30px" }}>
                              -
                            </button>
                            <span style={{ fontSize: "14px" }}>{simQty}</span>
                            <button onClick={() => onAddCart && onAddCart(item)}
                              style={{ background: "transparent", border: "none", color: "white", fontSize: "18px", cursor: "pointer", width: "30px" }}>
                              +
                            </button>
                          </div>
                        ) : (
                          <button className="padd" onClick={(e) => { e.stopPropagation(); onAddCart && onAddCart(item); }} style={{ marginTop: "8px" }}>
                            <i className="fas fa-basket-shopping"></i> {t.home.add}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
        </div>
      </div>
    </div>
  </>
  );
}
