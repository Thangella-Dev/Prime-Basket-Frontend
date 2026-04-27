import { KENYA_ALL_PRODUCTS } from "./kenya_products";

function normalizeCategory(category) {
  return String(category || "").trim().toLowerCase();
}

export function getFallbackCategoryProducts(category) {
  const targetCategory = normalizeCategory(category);

  return KENYA_ALL_PRODUCTS.filter((product) => {
    return normalizeCategory(product._cat) === targetCategory;
  }).map((product, index) => ({
    ...product,
    _cat: product._cat || category,
    _index: product._index ?? index,
    _uid: product._uid || `${product._cat || category}_${product._index ?? index}`,
  }));
}

export function getFallbackProductByUid(category, uid) {
  if (!uid) return null;

  const directMatch = KENYA_ALL_PRODUCTS.find((product) => product._uid === uid);
  if (directMatch) {
    return directMatch;
  }

  const targetCategory = normalizeCategory(category);
  return (
    KENYA_ALL_PRODUCTS.find((product) => {
      return (
        normalizeCategory(product._cat) === targetCategory &&
        `${product._cat}_${product._index}` === uid
      );
    }) || null
  );
}

export function getFallbackDeals(limit = 4) {
  return KENYA_ALL_PRODUCTS.filter((product) => product.oldPrice).slice(0, limit);
}
