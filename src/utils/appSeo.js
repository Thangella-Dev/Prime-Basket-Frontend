const DEFAULT_SITE_URL = "https://www.primebasket.com";
const SITE_NAME = "Prime Basket";
const DEFAULT_DESCRIPTION =
  "Prime Basket is a modern grocery shopping app for fresh produce, pantry essentials, dairy, beverages, and fast checkout experiences.";
const DEFAULT_IMAGE_PATH = "/assets/logo%20watermark.png";

const BUSINESS_INFO = {
  name: SITE_NAME,
  phone: "+91 80085 50199",
  email: "support@primebasket.com",
  streetAddress: "KPHB, JNTU Road",
  locality: "Hyderabad",
  region: "Telangana",
  postalCode: "500085",
  country: "IN",
  lat: "17.4948",
  lng: "78.3996",
};

const CATEGORY_VALUES = [
  "rice",
  "oil",
  "wheat-flour",
  "salt",
  "sugar",
  "chilli-powder",
  "turmeric-powder",
  "pulses",
  "masala",
  "fruits",
  "vegetables",
  "dairyProducts",
  "feminineHygiene",
  "homeNeeds",
  "babyCare",
  "instantFood",
  "milkPowders",
  "chipsAndNamkeens",
  "oralCare",
  "biscuitsAndCookies",
  "coolDrinks",
  "bodyCare",
  "meat",
  "all",
];

const CATEGORY_LABELS = {
  rice: "Rice",
  oil: "Cooking Oil",
  "wheat-flour": "Wheat Flour",
  salt: "Salt",
  sugar: "Sugar",
  "chilli-powder": "Chilli Powder",
  "turmeric-powder": "Turmeric Powder",
  pulses: "Pulses",
  masala: "Masala",
  fruits: "Fresh Fruits",
  vegetables: "Vegetables",
  dairyProducts: "Dairy Products",
  feminineHygiene: "Feminine Hygiene",
  homeNeeds: "Home Needs",
  babyCare: "Baby Care",
  instantFood: "Instant Food",
  milkPowders: "Milk Powders",
  chipsAndNamkeens: "Chips and Namkeens",
  oralCare: "Oral Care",
  biscuitsAndCookies: "Biscuits and Cookies",
  coolDrinks: "Cool Drinks",
  bodyCare: "Body Care",
  meat: "Meat",
  all: "All Categories",
};

const ACCOUNT_SECTIONS = ["profile", "orders", "addresses", "help"];

const STATIC_PAGE_PATHS = {
  about: "/about",
  contact: "/contact",
  privacy: "/privacy-policy",
  terms: "/terms-and-conditions",
  faq: "/faq",
  delivery: "/delivery-info",
  careers: "/careers",
  vendor: "/become-a-vendor",
  accessibility: "/accessibility",
  shipping: "/shipping-details",
  affiliate: "/affiliate-program",
  "farm-biz": "/farm-business",
  "farm-jobs": "/farm-careers",
  suppliers: "/our-suppliers",
  promotions: "/promotions",
  compare: "/compare-products",
  cart: "/cart",
  wishlist: "/wishlist",
  payment: "/checkout",
  "order-success": "/order-success",
  "under-dev": "/coming-soon",
};

const PATH_TO_STATIC_PAGE = Object.fromEntries(
  Object.entries(STATIC_PAGE_PATHS).map(([page, path]) => [path, page])
);

const NOINDEX_PAGES = new Set([
  "account",
  "cart",
  "wishlist",
  "payment",
  "order-success",
  "under-dev",
]);

function toPathSegment(value) {
  return String(value || "")
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

const CATEGORY_SEGMENTS = Object.fromEntries(
  CATEGORY_VALUES.map((value) => [value, toPathSegment(value)])
);

const SEGMENT_TO_CATEGORY = Object.fromEntries(
  Object.entries(CATEGORY_SEGMENTS).map(([value, segment]) => [segment, value])
);

const ACCOUNT_SEGMENTS = Object.fromEntries(
  ACCOUNT_SECTIONS.map((value) => [value, toPathSegment(value)])
);

const SEGMENT_TO_ACCOUNT = Object.fromEntries(
  Object.entries(ACCOUNT_SEGMENTS).map(([value, segment]) => [segment, value])
);

export function slugify(value) {
  return toPathSegment(value);
}

export function getCategoryLabel(category) {
  return CATEGORY_LABELS[category] || humanizeValue(category);
}

export function categoryToPathSegment(category) {
  return CATEGORY_SEGMENTS[category] || toPathSegment(category || "all");
}

export function pathSegmentToCategory(segment) {
  return SEGMENT_TO_CATEGORY[segment] || segment || null;
}

function humanizeValue(value) {
  return String(value || "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function buildCanonicalUrl(pathname) {
  const siteUrl =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL) ||
    (typeof window !== "undefined" && window.location?.origin) ||
    DEFAULT_SITE_URL;

  return new URL(pathname || "/", siteUrl.replace(/\/+$/, "/")).toString();
}

function getDefaultImageUrl() {
  return buildCanonicalUrl(DEFAULT_IMAGE_PATH);
}

function parsePriceNumber(value) {
  const number = Number.parseFloat(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(number) ? number : null;
}

function inferCurrency(product, language) {
  const rawPrice = `${product?.price || ""} ${product?.oldPrice || ""}`;
  if (rawPrice.includes("KES") || language === "ke") return "KES";
  return "INR";
}

function createBreadcrumbList(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

function setMetaTag(attributes, content) {
  if (typeof document === "undefined") return;

  const selector = Object.entries(attributes)
    .map(([key, value]) => `${key}="${value}"`)
    .join("][");
  let tag = document.head.querySelector(`meta[${selector}]`);

  if (!tag) {
    tag = document.createElement("meta");
    Object.entries(attributes).forEach(([key, value]) => tag.setAttribute(key, value));
    document.head.appendChild(tag);
  }

  tag.setAttribute("content", content || "");
}

function setLinkTag(attributes) {
  if (typeof document === "undefined") return;

  const selector = Object.entries(attributes)
    .filter(([key]) => key !== "href")
    .map(([key, value]) => `${key}="${value}"`)
    .join("][");
  let tag = document.head.querySelector(`link[${selector}]`);

  if (!tag) {
    tag = document.createElement("link");
    document.head.appendChild(tag);
  }

  Object.entries(attributes).forEach(([key, value]) => tag.setAttribute(key, value));
}

function setJsonLd(id, payload) {
  if (typeof document === "undefined") return;

  let tag = document.head.querySelector(`script[data-seo-jsonld="${id}"]`);
  if (!payload) {
    tag?.remove();
    return;
  }

  if (!tag) {
    tag = document.createElement("script");
    tag.type = "application/ld+json";
    tag.dataset.seoJsonld = id;
    document.head.appendChild(tag);
  }

  tag.textContent = JSON.stringify(payload);
}

function buildStaticPageMeta(page) {
  const titles = {
    about: "About Prime Basket",
    contact: "Contact Prime Basket",
    privacy: "Privacy Policy",
    terms: "Terms and Conditions",
    faq: "FAQ",
    delivery: "Delivery Information",
    careers: "Careers",
    vendor: "Become a Vendor",
    accessibility: "Accessibility",
    shipping: "Shipping Details",
    affiliate: "Affiliate Program",
    "farm-biz": "Farm Business",
    "farm-jobs": "Farm Careers",
    suppliers: "Our Suppliers",
    promotions: "Promotions",
    compare: "Compare Products",
  };

  const descriptions = {
    about: "Learn about Prime Basket, our mission, and our grocery delivery experience for customers across Hyderabad and Telangana.",
    contact: "Contact Prime Basket for grocery orders, delivery help, account support, and business enquiries in Hyderabad.",
    privacy: "Read the Prime Basket privacy policy covering customer data, order information, and account protection.",
    terms: "Review the Prime Basket terms and conditions for ordering, account usage, deliveries, and returns.",
    faq: "Find answers to common questions about deliveries, payments, orders, and account support on Prime Basket.",
    delivery: "Understand Prime Basket delivery timelines, coverage, and doorstep grocery fulfilment expectations.",
    careers: "Explore career opportunities with Prime Basket across operations, support, logistics, and digital commerce.",
    vendor: "Partner with Prime Basket as a vendor and grow your products with a modern grocery commerce platform.",
    accessibility: "Read about Prime Basket accessibility efforts and inclusive shopping improvements.",
    shipping: "See shipping and fulfilment details for Prime Basket orders and delivery operations.",
    affiliate: "Join the Prime Basket affiliate program and promote a high-conversion grocery commerce experience.",
    "farm-biz": "Discover Prime Basket farm business opportunities and supply partnerships.",
    "farm-jobs": "Explore farm and sourcing career opportunities with Prime Basket.",
    suppliers: "Meet Prime Basket suppliers and sourcing partners behind our grocery assortment.",
    promotions: "See the latest promotions, grocery offers, and seasonal savings from Prime Basket.",
    compare: "Compare products and evaluate grocery essentials faster with Prime Basket.",
  };

  const title = titles[page] || humanizeValue(page);
  return {
    title: `${title} | ${SITE_NAME}`,
    description: descriptions[page] || DEFAULT_DESCRIPTION,
  };
}

function buildSeoPayload({ page, category, product, language, accountSection }) {
  const canonicalPath = buildAppPath({
    page,
    cat: category,
    prod: product,
    accSec: accountSection,
  });
  const canonicalUrl = buildCanonicalUrl(canonicalPath);
  const imageUrl = product?.imageUrl || getDefaultImageUrl();
  const breadcrumbs = [{ name: "Home", path: "/" }];
  let title = `${SITE_NAME} | Grocery Delivery in Hyderabad`;
  let description =
    "Shop fresh fruits, vegetables, dairy, pantry essentials, and daily grocery needs with fast delivery in Hyderabad, Telangana from Prime Basket.";
  let ogType = "website";
  let schema = null;

  if (page === "category" && category) {
    const categoryLabel = getCategoryLabel(category);
    title = `${categoryLabel} | ${SITE_NAME} Hyderabad`;
    description = `Shop ${categoryLabel.toLowerCase()} online with fast grocery delivery in Hyderabad, Telangana. Prime Basket brings fresh and everyday essentials to your doorstep.`;
    breadcrumbs.push({ name: categoryLabel, path: canonicalPath });
    schema = [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        description,
        url: canonicalUrl,
        isPartOf: buildCanonicalUrl("/"),
      },
      createBreadcrumbList(breadcrumbs),
    ];
  } else if (page === "product" && product) {
    const categoryLabel = getCategoryLabel(product._cat || category);
    const priceValue = parsePriceNumber(product.price);
    const oldPriceValue = parsePriceNumber(product.oldPrice);
    const currency = inferCurrency(product, language);
    title = `${product.name} | ${SITE_NAME}`;
    description = `Buy ${product.name}${product.brand ? ` by ${product.brand}` : ""} from Prime Basket with fast grocery delivery in Hyderabad, Telangana.${priceValue ? ` Price: ${currency} ${priceValue}.` : ""}`;
    ogType = "product";
    breadcrumbs.push({
      name: categoryLabel,
      path: buildAppPath({ page: "category", cat: product._cat || category }),
    });
    breadcrumbs.push({ name: product.name, path: canonicalPath });
    schema = [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        image: [product.imageUrl || imageUrl],
        description,
        sku: product._uid || undefined,
        category: categoryLabel,
        brand: product.brand
          ? {
              "@type": "Brand",
              name: product.brand,
            }
          : undefined,
        offers: priceValue
          ? {
              "@type": "Offer",
              url: canonicalUrl,
              priceCurrency: currency,
              price: priceValue,
              priceValidUntil: "2027-12-31",
              availability: "https://schema.org/InStock",
              itemCondition: "https://schema.org/NewCondition",
            }
          : undefined,
        aggregateRating: product.stars
          ? {
              "@type": "AggregateRating",
              ratingValue: Number(product.stars),
              reviewCount: Number(product.reviews || 1),
            }
          : undefined,
        additionalProperty: oldPriceValue
          ? [
              {
                "@type": "PropertyValue",
                name: "Old Price",
                value: `${currency} ${oldPriceValue}`,
              },
            ]
          : undefined,
      },
      createBreadcrumbList(breadcrumbs),
    ];
  } else if (page === "home") {
    schema = [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME,
        url: buildCanonicalUrl("/"),
        description,
      },
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: SITE_NAME,
        url: buildCanonicalUrl("/"),
        logo: getDefaultImageUrl(),
        contactPoint: {
          "@type": "ContactPoint",
          telephone: BUSINESS_INFO.phone,
          contactType: "customer support",
          areaServed: "IN",
          availableLanguage: ["English", "Swahili"],
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "GroceryStore",
        name: SITE_NAME,
        url: buildCanonicalUrl("/"),
        image: getDefaultImageUrl(),
        telephone: BUSINESS_INFO.phone,
        email: BUSINESS_INFO.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: BUSINESS_INFO.streetAddress,
          addressLocality: BUSINESS_INFO.locality,
          addressRegion: BUSINESS_INFO.region,
          postalCode: BUSINESS_INFO.postalCode,
          addressCountry: BUSINESS_INFO.country,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: BUSINESS_INFO.lat,
          longitude: BUSINESS_INFO.lng,
        },
        areaServed: [
          {
            "@type": "City",
            name: "Hyderabad",
          },
          {
            "@type": "State",
            name: "Telangana",
          },
        ],
      },
    ];
  } else {
    const staticMeta = buildStaticPageMeta(page);
    title = staticMeta.title;
    description = staticMeta.description;
    if (page && page !== "home") {
      breadcrumbs.push({ name: title.replace(` | ${SITE_NAME}`, ""), path: canonicalPath });
      schema = [
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: title,
          description,
          url: canonicalUrl,
        },
        createBreadcrumbList(breadcrumbs),
      ];
    }
  }

  return {
    canonicalPath,
    canonicalUrl,
    description,
    imageUrl,
    ogType,
    robots: NOINDEX_PAGES.has(page) ? "noindex, nofollow" : "index, follow",
    schema,
    title,
  };
}

export function buildAppPath({ page, cat, prod, accSec }) {
  if (!page || page === "home") return "/";

  if (page === "category") {
    return `/category/${categoryToPathSegment(cat || "all")}`;
  }

  if (page === "product" && (prod?._uid || cat)) {
    const category = prod?._cat || cat || "all";
    if (!prod?._uid) {
      return `/category/${categoryToPathSegment(category)}`;
    }
    const uid = encodeURIComponent(prod._uid);
    const slug = slugify(prod?.name || "product");
    return `/product/${categoryToPathSegment(category)}/${uid}/${slug}`;
  }

  if (page === "account") {
    const section = ACCOUNT_SEGMENTS[accSec] || ACCOUNT_SEGMENTS.profile;
    return section === ACCOUNT_SEGMENTS.profile ? "/account" : `/account/${section}`;
  }

  return STATIC_PAGE_PATHS[page] || "/";
}

export function parseLocationToState(pathname) {
  const cleanPath = pathname && pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";
  const parts = cleanPath.split("/").filter(Boolean);

  if (cleanPath === "/") {
    return { page: "home", cat: null, productUid: null, accSec: "profile" };
  }

  if (parts[0] === "category") {
    return {
      page: "category",
      cat: pathSegmentToCategory(parts[1] || "all"),
      productUid: null,
      accSec: "profile",
    };
  }

  if (parts[0] === "product") {
    return {
      page: "product",
      cat: pathSegmentToCategory(parts[1] || ""),
      productUid: parts[2] ? decodeURIComponent(parts[2]) : null,
      accSec: "profile",
    };
  }

  if (parts[0] === "account") {
    return {
      page: "account",
      cat: null,
      productUid: null,
      accSec: SEGMENT_TO_ACCOUNT[parts[1]] || "profile",
    };
  }

  const matchedPage = PATH_TO_STATIC_PAGE[cleanPath];
  if (matchedPage) {
    return {
      page: matchedPage,
      cat: null,
      productUid: null,
      accSec: "profile",
    };
  }

  return { page: "home", cat: null, productUid: null, accSec: "profile" };
}

export function buildHistoryState({ page, cat, prod, accSec }) {
  return {
    page: page || "home",
    cat: cat || null,
    prod: prod || null,
    accSec: page === "account" ? accSec || "profile" : null,
  };
}

export function applySeo({ page, category, product, language = "en", accountSection = "profile" }) {
  if (typeof document === "undefined") return;

  const seo = buildSeoPayload({
    page,
    category,
    product,
    language,
    accountSection,
  });

  document.title = seo.title;
  setMetaTag({ name: "description" }, seo.description);
  setMetaTag({ name: "robots" }, seo.robots);
  setMetaTag({ property: "og:title" }, seo.title);
  setMetaTag({ property: "og:description" }, seo.description);
  setMetaTag({ property: "og:url" }, seo.canonicalUrl);
  setMetaTag({ property: "og:type" }, seo.ogType);
  setMetaTag({ property: "og:site_name" }, SITE_NAME);
  setMetaTag({ property: "og:image" }, seo.imageUrl);
  setMetaTag({ name: "twitter:card" }, "summary_large_image");
  setMetaTag({ name: "twitter:title" }, seo.title);
  setMetaTag({ name: "twitter:description" }, seo.description);
  setMetaTag({ name: "twitter:image" }, seo.imageUrl);
  setMetaTag({ name: "geo.region" }, "IN-TG");
  setMetaTag({ name: "geo.placename" }, "Hyderabad");
  setMetaTag({ name: "geo.position" }, `${BUSINESS_INFO.lat};${BUSINESS_INFO.lng}`);
  setMetaTag({ name: "ICBM" }, `${BUSINESS_INFO.lat}, ${BUSINESS_INFO.lng}`);
  setLinkTag({ rel: "canonical", href: seo.canonicalUrl });
  setJsonLd("prime-basket-seo", seo.schema);
}
