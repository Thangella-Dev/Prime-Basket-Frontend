import { useEffect, useState } from "react";
import { database, hasFirebaseConfig } from "../firebase";
import { ref, get } from "firebase/database";
import { useT } from "../i18n/translations";
import { mergeCategoryProducts } from "../data/catalogFallback";

const CATEGORY_LABELS = {
  rice: "Rice",
  oil: "Oil",
  "wheat-flour": "Wheat Flour",
  salt: "Salt",
  sugar: "Sugar",
  "chilli-powder": "Chilli Powder",
  "turmeric-powder": "Turmeric Powder",
  pulses: "Pulses",
  masala: "Masala",
  fruits: "Fruits",
  vegetables: "Vegetables",
  dairyProducts: "Dairy Products",
  feminineHygiene: "Feminine Hygiene",
  homeNeeds: "Home Needs",
  babyCare: "Baby Care",
  instantFood: "Instant Food",
  milkPowders: "Milk Powders",
  chipsAndNamkeens: "Chips & Namkeens",
  oralCare: "Oral Care",
  biscuitsAndCookies: "Biscuits & Cookies",
  coolDrinks: "Cool Drinks",
  bodyCare: "Body Care",
};

function PremiumSkeletonCard({ index }) {
  return (
    <div key={index} className="premium-product-skeleton premium-skeleton-surface" aria-hidden="true">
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
  );
}

function Products({ category, onAddCart, language = "en" }) {
  const t = useT(language);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const getTranslatedName = (name) => {
    if (!name) return "";
    if (t.products?.[name]) return t.products[name];
    const entries = Object.entries(t.products || {}).sort((a, b) => b[0].length - a[0].length);
    for (const [key, val] of entries) {
      if (name.toLowerCase().includes(key.toLowerCase())) return val;
    }
    return name;
  };

  useEffect(() => {
    if (!category) return;

    setLoading(true);
    setProducts([]);

    if (!hasFirebaseConfig || !database) {
      setProducts(mergeCategoryProducts(category));
      setLoading(false);
      return;
    }

    const productsRef = ref(database, "categories/" + category);

    get(productsRef)
      .then((snapshot) => {
        const data = snapshot.val();
        let list = mergeCategoryProducts(category, data ? Object.values(data) : []);
        if (language === "ke") {
          list = list.filter((p) => {
            const n = (p.name || "").toLowerCase();
            return t.products && Object.keys(t.products).some((k) => n.includes(k.toLowerCase()));
          });
        }
        setProducts(list);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Products fetch failed, using fallback catalog:", error);
        setProducts(mergeCategoryProducts(category));
        setLoading(false);
      });
  }, [category, language, t.products]);

  if (!category) return null;

  return (
    <section className="products-section">
      <div className="container">
        <div className="sec-header">
          <div>
            <div className="sec-title">
              {t.categories?.[category.replace("-", "")] || CATEGORY_LABELS[category] || category}
            </div>
          </div>
        </div>

        <div className="products-grid" id="pGrid">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => <PremiumSkeletonCard key={i} index={i} />)
          ) : products.length === 0 ? (
            <p style={{ padding: "2rem", color: "#888" }}>No products found.</p>
          ) : (
            products.map((item, index) => {
              const translatedName = getTranslatedName(item.name);
              const deliveryText = item.delivery || "Free Delivery";
              const unitLabel = item.standard || item.unit || item.quantity || "1 unit";
              const stockInfo = item.inStock === false
                ? { text: t.product.outOfStock, klass: "outofstock", disabled: true }
                : item.stock != null && item.stock <= 3
                  ? { text: `Only ${item.stock} left`, klass: "warning", disabled: false }
                  : { text: t.product.inStock || "In Stock", klass: "instock", disabled: false };
              return (
                <div key={index} className="pcard">
                  {item.badge && (
                    <span className="pbadge bo">
                      {t.badges?.[item.badge.toLowerCase()] || item.badge}
                    </span>
                  )}
                  <span className="delivery-badge">{deliveryText}</span>
                  <button className="pwish">
                    <i className="far fa-heart"></i>
                  </button>
                  <div className="pimg">
                    <img
                      src={item.imageUrl}
                      alt={translatedName}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="pbrand">{item.brand}</div>
                  <div className="pname">{translatedName}</div>
                  <div className="pweight">{unitLabel}</div>
                  {item.stars != null && (
                    <div className="pstars">
                      ★ {item.stars} {item.reviews && <span>({item.reviews})</span>}
                    </div>
                  )}
                  <div className={"pstock " + stockInfo.klass}>{stockInfo.text}</div>
                  <div className="p-action-row" style={{ marginTop: 8 }}>
                    <button
                      className="padd"
                      disabled={stockInfo.disabled}
                      onClick={() => onAddCart && onAddCart(item)}
                    >
                      <i className="fas fa-basket-shopping"></i> {stockInfo.disabled ? (t.product.unavailable || "Unavailable") : (t.home.add || "Add")}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

export default Products;
