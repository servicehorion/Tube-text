/**
 * Script de conversion : HTML Superdesign → Next.js pages (JSX)
 * Règle : zéro modification de structure HTML/CSS
 * Seuls changements autorisés :
 *   1. class → className
 *   2. <iconify-icon icon="X" class="Y"> → <Icon icon="X" className="Y" />
 *   3. https://p.superdesign.dev/draft/ID → notre route Next.js
 *   4. Suppression des CDN scripts (Tailwind, Iconify)
 *   5. Extraction du <body> comme JSX return
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HTML_DIR = path.resolve('c:/Users/DELL/Downloads/frontend miam-yum');
const OUT_DIR  = path.resolve(__dirname, '../src/app');

// ─── MAPPING : Superdesign draft ID → route Next.js ───────────────────────────
const DRAFT_MAP = {
  // Bottom navigation principale
  '1310a121-c3cc-4c0b-a61e-80a3e44a4e6d': '/',
  'dc629fc7-ac87-4d26-a858-f99c0d5bb1c1': '/explore',
  '4bdd26a4-e9b6-4b02-b6e5-6d980dc9557f': '/orders',
  '566da5b2-9e0e-465a-8056-593ea99acd3d': '/profile/wallet',
  '9e89a18d-8cab-4beb-9d59-9b20eb4aa769': '/profile',

  // Onboarding / Auth
  'e27973b4-e7fb-4384-82e4-6f65c114f985': '/welcome',
  'aed3ff5e-0c46-4bd9-b83e-f2b0d5dec039': '/onboarding/permissions',
  '092f8e9b-b4f2-47ae-92d3-5255eeceba35': '/auth/signup',
  '15dc79d3-0356-444f-aa4d-fb6b176724f1': '/onboarding/address',
  '1d364df7-b932-4131-8679-e05d51df2f4f': '/auth/login',
  '8d81302b-e324-4b11-9b81-40572aa6087b': '/auth/signup',
  'bdf0aac4-39b1-4bbb-94ad-3e08566ff996': '/auth/login',

  // Restaurants & menu
  '95604a79-e3f5-4aa3-9ac5-4ea1d9d59dbe': '/restaurants/restaurant-id',
  'e6ad526b-5915-4864-ab33-9ba54fb8a483': '/restaurants/restaurant-id/menu',
  'e6b47caf-d7bd-42f6-8648-8b74945fbf34': '/restaurants/restaurant-id',
  '3f5aba90-3b04-4091-9c27-b9233270788f': '/restaurants/restaurant-id/dish/dish-id',
  'fd09c74f-f325-488d-b5fe-257434f5e91a': '/restaurants/restaurant-id',

  // Panier & checkout
  '773cd4b8-d596-409c-a208-f3fb1e48ad1b': '/cart',
  'be58b121-15a8-492b-8d29-bf46a69d4548': '/checkout',
  '131ea0e0-8b62-4aba-8f83-9a2dc85ad6ca': '/checkout/payment',
  '018f9856-1e2f-4b25-abe0-05516b3873c9': '/checkout/confirmation',
  '61a17f14-c1c3-4e10-9810-a98021c7669a': '/checkout/confirmation',

  // Commandes
  '4bc81d7a-d636-426d-b817-cea12f1d7a73': '/orders/order-id/tracking',
  '9598280b-d6b9-4764-9358-9c30133cefd4': '/orders/order-id',
  '1e136a03-bdde-4bc5-a870-511f6210d096': '/orders/order-id',
  'b12d6066-a49d-498a-960a-ba75db8630d2': '/orders/order-id/rate',

  // Favoris
  'cbd9635b-eb65-49d9-ba74-e1582be2e008': '/favorites',
  '92c09352-e09d-4371-ba4f-5f47523ee5d3': '/favorites/dishes',

  // Profil sous-pages
  'b11a3e84-c01d-4f0a-b9c5-37d8b76d2f8d': '/profile/edit',
  '039b368e-a921-44a9-8886-0a01083c1818': '/profile/addresses',
  'bb210302-d550-4801-b844-f4b3400fe352': '/profile/payment-methods',
  'b11a3e84-c01d-4f0a-b9c5-37d8b76d2f8d': '/profile/edit',
};

// ─── MAPPING : fichier HTML → route Next.js / dossier de sortie ───────────────
const FILE_ROUTES = {
  '01-miam-yum-food-delivery-interconnected-ui.html': { route: '/', file: 'page.tsx' },
  '02-miam-yum-welcome.html':                         { route: '/welcome', file: 'welcome/page.tsx' },
  '03-onboarding-2-permissions.html':                 { route: '/onboarding/permissions', file: 'onboarding/permissions/page.tsx' },
  '04-miam-yum-sign-up.html':                         { route: '/auth/signup', file: 'auth/signup/page.tsx' },
  '05-onboarding-4-adresse.html':                     { route: '/onboarding/address', file: 'onboarding/address/page.tsx' },
  '06-connexion-miam-yum.html':                       { route: '/auth/login', file: 'auth/login/page.tsx' },
  '07-miam-yum-r-sultats-de-recherche.html':          { route: '/search', file: 'search/page.tsx' },
  '08-miam-yum-restaurant-details.html':              { route: '/restaurants/[slug]', file: 'restaurants/[slug]/page.tsx' },
  '09-miam-yum-restaurant-menu.html':                 { route: '/restaurants/[slug]/menu', file: 'restaurants/[slug]/menu/page.tsx' },
  '10-d-tails-du-plat-classic-supreme-burger.html':   { route: '/restaurants/[slug]/dish/[id]', file: 'restaurants/[slug]/dish/[id]/page.tsx' },
  '11-miam-yum-shopping-cart.html':                   { route: '/cart', file: 'cart/page.tsx' },
  '12-checkout-address-miam-yum.html':                { route: '/checkout', file: 'checkout/page.tsx' },
  '13-checkout-payment-miam-yum.html':                { route: '/checkout/payment', file: 'checkout/payment/page.tsx' },
  '14-order-confirmation.html':                       { route: '/checkout/confirmation', file: 'checkout/confirmation/page.tsx' },
  '15-suivi-de-commande-miam-yum.html':               { route: '/orders/[id]/tracking', file: 'orders/[id]/tracking/page.tsx' },
  '16-historique-des-commandes-miam-yum.html':        { route: '/orders', file: 'orders/page.tsx' },
  '17-miam-yum-d-tails-de-la-commande.html':          { route: '/orders/[id]', file: 'orders/[id]/page.tsx' },
  '18-rate-order-miam-yum.html':                      { route: '/orders/[id]/rate', file: 'orders/[id]/rate/page.tsx' },
  '19-miam-yum-favorites-restaurants.html':           { route: '/favorites', file: 'favorites/page.tsx' },
  '20-miam-yum-plats-favoris.html':                   { route: '/favorites/dishes', file: 'favorites/dishes/page.tsx' },
  '21-search-explore.html':                           { route: '/explore', file: 'explore/page.tsx' },
  '22-profile-dashboard.html':                        { route: '/profile', file: 'profile/page.tsx' },
  '23-profile-edit-miam-yum.html':                    { route: '/profile/edit', file: 'profile/edit/page.tsx' },
  '24-miam-yum-carnet-d-adresses.html':               { route: '/profile/addresses', file: 'profile/addresses/page.tsx' },
  '25-modes-de-paiement-miam-yum.html':               { route: '/profile/payment-methods', file: 'profile/payment-methods/page.tsx' },
  '26-miam-yum-portefeuille.html':                    { route: '/profile/wallet', file: 'profile/wallet/page.tsx' },
  '27-miam-yum-transfert-de-portefeuille.html':       { route: '/profile/wallet/transfer', file: 'profile/wallet/transfer/page.tsx' },
  '28-wallet-request.html':                           { route: '/profile/wallet/request', file: 'profile/wallet/request/page.tsx' },
  '29-miam-yum-param-tres-de-notifications.html':     { route: '/profile/notifications', file: 'profile/notifications/page.tsx' },
  '30-miam-yum-settings.html':                        { route: '/profile/settings', file: 'profile/settings/page.tsx' },
  '31-centre-d-aide-miam-yum.html':                   { route: '/help', file: 'help/page.tsx' },
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function replaceDraftUrls(html, currentRoute) {
  return html.replace(
    /https:\/\/p\.superdesign\.dev\/draft\/([a-f0-9-]+)/g,
    (_, id) => {
      const route = DRAFT_MAP[id];
      if (!route) {
        console.warn(`  ⚠ Draft ID inconnu: ${id}`);
        return '#';
      }
      return route;
    }
  );
}

// Convert CSS property name to camelCase for JSX style object
function cssPropToCamel(prop) {
  return prop.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

// Convert inline style string to JSX style object string
function styleStringToJsx(styleStr) {
  const pairs = styleStr.split(';').map(s => s.trim()).filter(Boolean);
  const entries = pairs.map(pair => {
    const idx = pair.indexOf(':');
    if (idx === -1) return null;
    const prop = cssPropToCamel(pair.slice(0, idx));
    const val  = pair.slice(idx + 1).trim().replace(/'/g, "\\'");
    return `${prop}: '${val}'`;
  }).filter(Boolean);
  return `{{ ${entries.join(', ')} }}`;
}

function htmlToJsx(html) {
  return html
    // 1. HTML comments → JSX comments
    .replace(/<!--([\s\S]*?)-->/g, (_, content) => `{/*${content}*/}`)
    // 2. class → className
    .replace(/(\s)class=/g, '$1className=')
    // 3. htmlFor pour <label for="">
    .replace(/(\s)for=/g, '$1htmlFor=')
    // 4. tabindex → tabIndex
    .replace(/(\s)tabindex=/g, '$1tabIndex=')
    // 5. style="..." → style={{...}} (required for JSX compatibility)
    .replace(/\sstyle="([^"]+)"/g, (_, css) => ` style=${styleStringToJsx(css)}`)
    // 6. <iconify-icon icon="X" class="Y"></iconify-icon> → <Icon icon="X" className="Y" />
    .replace(/<iconify-icon([^>]*)><\/iconify-icon>/g, (_, attrs) => {
      const cleanAttrs = attrs.replace(/\sclass=/g, ' className=');
      return `<Icon${cleanAttrs} />`;
    })
    .replace(/<iconify-icon([^>]*)\/>/g, (_, attrs) => {
      const cleanAttrs = attrs.replace(/\sclass=/g, ' className=');
      return `<Icon${cleanAttrs} />`;
    })
    // 7. Self-closing void elements
    .replace(/<(input|img|br|hr|area|base|col|embed|param|source|track|wbr)([^>]*)(?<!\/)>/g,
      (_, tag, attrs) => `<${tag}${attrs} />`)
    ;
}

function extractBody(html) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  return bodyMatch ? bodyMatch[1].trim() : html;
}

function extractInlineStyles(html) {
  const styles = [];
  html.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
    styles.push(css.trim());
  });
  return styles.join('\n');
}

function extractTitle(html) {
  const m = html.match(/<title[^>]*>(.*?)<\/title>/i);
  return m ? m[1].trim() : 'Miam-Yum';
}

function convertFile(htmlFile, outFile, route) {
  const html = fs.readFileSync(htmlFile, 'utf8');
  const title = extractTitle(html);
  const inlineStyles = extractInlineStyles(html);

  // Replace draft URLs first
  let processed = replaceDraftUrls(html, route);

  // Extract body content
  let bodyContent = extractBody(processed);

  // Remove prefetch links (no longer needed)
  bodyContent = bodyContent.replace(/<link\s+rel="prefetch"[^>]*>/g, '');

  // Convert to JSX
  bodyContent = htmlToJsx(bodyContent);

  // Remove any remaining script/link tags in body
  bodyContent = bodyContent.replace(/<script\s+src="https:\/\/cdn\.tailwindcss\.com"[^>]*><\/script>/g, '');
  bodyContent = bodyContent.replace(/<script\s+src="https:\/\/code\.iconify\.design[^"]*"[^>]*><\/script>/g, '');
  bodyContent = bodyContent.replace(/<link\s+href="https:\/\/fonts\.googleapis\.com[^"]*"[^>]*\/?>/g, '');

  // Build inline style string - remove anything already in globals.css
  const pageStyles = inlineStyles
    // Remove view-transition blocks (multi-line safe)
    .replace(/@view-transition\s*\{[\s\S]*?\}/g, '')
    // Remove ::view-transition rules
    .replace(/::view-transition-[\s\S]*?\{[\s\S]*?\}/g, '')
    // Remove @keyframes fade-* blocks
    .replace(/@keyframes\s+fade-[\w-]+\s*\{[\s\S]*?\}/g, '')
    // Remove .no-scrollbar (already in globals.css)
    .replace(/\.no-scrollbar[\s\S]*?\}/g, '')
    // Remove body font rules (already in globals.css)
    .replace(/body\s*\{[\s\S]*?\}/g, '')
    .trim();

  // Generate component name from filename — must start with a letter
  const baseName = path.basename(htmlFile, '.html');
  const componentName = 'Page' + baseName
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join('')
    .replace(/[^a-zA-Z0-9]/g, '');

  const hasDynamicParam = route.includes('[');

  const tsx = `"use client";

import { Icon } from "@iconify/react";
${pageStyles ? `
// Page-specific styles (from original Superdesign export)
const pageStyles = \`${pageStyles.replace(/`/g, '\\`')}\`;
` : ''}
export default function ${componentName}Page(${hasDynamicParam ? '{ params }: { params: Record<string, string> }' : ''}) {
  return (
    <>
      ${pageStyles ? `<style dangerouslySetInnerHTML={{ __html: pageStyles }} />` : ''}
      ${bodyContent}
    </>
  );
}
`;

  // Write output
  const outPath = path.join(OUT_DIR, outFile);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, tsx, 'utf8');
  console.log(`  ✓ ${outFile}`);
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
console.log('🚀 Conversion HTML → Next.js pages\n');

let ok = 0, fail = 0;

for (const [htmlFilename, { route, file }] of Object.entries(FILE_ROUTES)) {
  const htmlPath = path.join(HTML_DIR, htmlFilename);
  if (!fs.existsSync(htmlPath)) {
    console.warn(`  ✗ Fichier introuvable: ${htmlFilename}`);
    fail++;
    continue;
  }
  try {
    convertFile(htmlPath, file, route);
    ok++;
  } catch (e) {
    console.error(`  ✗ Erreur sur ${htmlFilename}: ${e.message}`);
    fail++;
  }
}

console.log(`\n✅ ${ok} pages converties | ❌ ${fail} erreurs`);
