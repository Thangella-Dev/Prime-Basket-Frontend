import fs from "node:fs";
import path from "node:path";

const DEFAULT_SITE_URL = "https://www.primebasket.com";
const siteUrl = (process.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
const publicDir = path.resolve("public");

const sitemapPaths = [
  ["/", "daily", "1.0"],
  ["/about", "monthly", "0.7"],
  ["/contact", "monthly", "0.7"],
  ["/faq", "weekly", "0.7"],
  ["/privacy-policy", "yearly", "0.4"],
  ["/terms-and-conditions", "yearly", "0.4"],
  ["/delivery-info", "monthly", "0.6"],
  ["/category/fruits", "daily", "0.9"],
  ["/category/vegetables", "daily", "0.9"],
  ["/category/dairy-products", "daily", "0.9"],
  ["/category/instant-food", "weekly", "0.8"],
  ["/category/cool-drinks", "weekly", "0.8"],
  ["/category/biscuits-and-cookies", "weekly", "0.8"],
];

const robots = `User-agent: *
Allow: /

Disallow: /account
Disallow: /account/
Disallow: /cart
Disallow: /wishlist
Disallow: /checkout
Disallow: /order-success

Sitemap: ${siteUrl}/sitemap.xml
`;

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths
  .map(
    ([pathname, changefreq, priority]) => `  <url>
    <loc>${siteUrl}${pathname}</loc>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

const security = `Contact: mailto:support@primebasket.com
Expires: 2027-12-31T23:59:59.000Z
Preferred-Languages: en, sw
Canonical: ${siteUrl}/security.txt
Policy: ${siteUrl}/privacy-policy
`;

fs.writeFileSync(path.join(publicDir, "robots.txt"), robots);
fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(publicDir, "security.txt"), security);

console.log(`SEO public files generated for ${siteUrl}`);
