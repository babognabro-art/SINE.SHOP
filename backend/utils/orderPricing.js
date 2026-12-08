// =====================================================
// SINE.SHOP — calcul des montants d'une commande (source unique)
// -----------------------------------------------------
// Le récapitulatif montré au client (POST /orders/quote) et la commande
// réellement créée (POST /orders) passent par ces mêmes fonctions : le
// client voit exactement le montant qui lui sera facturé.
//  - prix des articles : prix ACTUEL du produit (promo comprise), jamais
//    celui mémorisé dans le panier ni envoyé par le navigateur ;
//  - une commande par vendeur, chacune avec ses frais de livraison
//    calculés sur le poids de SES articles (chaque boutique expédie
//    séparément) ;
//  - taxe : TAX_RATE (ex. 0.18), 0 par défaut — aucune taxe n'est
//    annoncée au client tant qu'elle n'est pas configurée.
// =====================================================

const DELIVERY_MODES = {
  sine: 'Livraison SINE.SHOP (Abidjan)',
  personnel: 'Livreur personnel',
  entrepot: "Retrait à l'entrepôt",
  express: 'Livraison express hors Abidjan',
};

// [poids maximum en kg, frais en FCFA] — grille affichée sur /commande
const WEIGHT_GRID = [[2, 1500], [4, 2000], [6, 2600], [10, 5000], [15, 7500], [20, 11000], [25, 13500], [30, 15000]];
const MAX_WEIGHT_KG = 30;
// Poids retenu pour un article dont le vendeur n'a pas indiqué le poids
const DEFAULT_ITEM_WEIGHT_KG = 0.5;

const ABIDJAN_AREAS = ['abidjan', 'abobo', 'adjame', 'anyama', 'attecoube', 'bingerville', 'cocody',
  'koumassi', 'marcory', 'plateau', 'port-bouet', 'port bouet', 'songon', 'treichville', 'yopougon',
  'riviera', 'angre', 'deux plateaux', '2 plateaux', 'zone 4', 'bietry'];

function normalize(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

function isAbidjan(address) {
  const where = normalize([address && address.city, address && address.district].filter(Boolean).join(' '));
  if (!where) return false;
  return ABIDJAN_AREAS.some((a) => where.includes(a));
}

function taxRate() {
  const r = Number(process.env.TAX_RATE);
  return Number.isFinite(r) && r > 0 && r < 1 ? r : 0;
}

function unitPrice(product) {
  const p = Number(product.price) || 0;
  const d = Number(product.discountedPrice) || 0;
  return d > 0 && d < p ? d : p;
}

function itemWeight(product) {
  const w = Number(product.weight);
  return Number.isFinite(w) && w > 0 ? w : DEFAULT_ITEM_WEIGHT_KG;
}

// Frais pour UN envoi (une boutique). Renvoie { fee, pending, error }.
//  pending : prix communiqué plus tard par l'équipe (express hors Abidjan).
function deliveryFee(mode, weightKg, address) {
  if (!DELIVERY_MODES[mode]) return { fee: 0, pending: false, error: 'Mode de livraison inconnu.' };
  if (mode === 'personnel' || mode === 'entrepot') return { fee: 0, pending: false, error: null };
  if (mode === 'express') return { fee: 0, pending: true, error: null };
  if (!isAbidjan(address)) {
    return { fee: 0, pending: false, error: 'La livraison SINE.SHOP couvre Abidjan. Hors Abidjan, choisissez « Livraison express ».' };
  }
  if (weightKg > MAX_WEIGHT_KG) {
    return { fee: 0, pending: false, error: `Colis de plus de ${MAX_WEIGHT_KG} kg : contactez le support pour la livraison.` };
  }
  const row = WEIGHT_GRID.find(([max]) => weightKg <= max);
  return { fee: row ? row[1] : WEIGHT_GRID[WEIGHT_GRID.length - 1][1], pending: false, error: null };
}

// lines : [{ product (document peuplé, avec seller), quantity, selectedAttributes }]
// Renvoie le devis complet, groupé par vendeur.
function buildQuote(lines, { deliveryMode = 'sine', address = {} } = {}) {
  const rate = taxRate();
  const groups = new Map();
  const problems = [];

  for (const line of lines) {
    const product = line.product;
    if (!product) continue;
    const quantity = Math.max(1, Math.floor(Number(line.quantity) || 1));
    if (product.removedByModeration || product.isAvailable === false || (Number(product.stock) || 0) < quantity) {
      problems.push(`« ${product.name} » n'est plus disponible en quantité suffisante.`);
    }
    const seller = product.seller || {};
    const sellerId = String(seller._id || seller);
    if (!groups.has(sellerId)) {
      groups.set(sellerId, {
        seller: {
          id: sellerId,
          storeName: seller.storeName || [seller.firstName, seller.lastName].filter(Boolean).join(' ') || 'Boutique',
          avatar: seller.avatar || null,
        },
        items: [],
        weightKg: 0,
        subtotal: 0,
      });
    }
    const g = groups.get(sellerId);
    const price = unitPrice(product);
    g.items.push({
      product: product._id,
      name: product.name,
      quantity,
      price,
      total: price * quantity,
      selectedAttributes: line.selectedAttributes || {},
    });
    g.subtotal += price * quantity;
    g.weightKg += itemWeight(product) * quantity;
  }

  let subtotal = 0, shipping = 0, tax = 0, pending = false;
  const sellers = [];
  for (const g of groups.values()) {
    const d = deliveryFee(deliveryMode, g.weightKg, address);
    if (d.error && !problems.includes(d.error)) problems.push(d.error);
    const gTax = Math.round(g.subtotal * rate);
    const out = {
      ...g,
      weightKg: Math.round(g.weightKg * 10) / 10,
      shippingCost: d.fee,
      shippingPending: d.pending,
      tax: gTax,
      total: g.subtotal + d.fee + gTax,
    };
    subtotal += out.subtotal; shipping += out.shippingCost; tax += gTax; pending = pending || d.pending;
    sellers.push(out);
  }

  return {
    deliveryMode,
    deliveryLabel: DELIVERY_MODES[deliveryMode] || deliveryMode,
    sellers,
    subtotal,
    shipping,
    shippingPending: pending,
    tax,
    taxRate: rate,
    total: subtotal + shipping + tax,
    problems,
  };
}

// Nettoie l'adresse envoyée par le navigateur (champs connus, longueur bornée)
function cleanAddress(raw) {
  const a = raw && typeof raw === 'object' ? raw : {};
  const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  return {
    fullName: s(a.fullName, 80),
    email: s(a.email, 120).toLowerCase(),
    phone: s(a.phone, 30),
    street: s(a.street, 160),
    district: s(a.district, 80),
    landmark: s(a.landmark, 160),
    city: s(a.city, 80),
    state: s(a.state, 80),
    country: s(a.country, 4).toUpperCase(),
    postalCode: s(a.postalCode, 20),
  };
}

// Champs obligatoires selon le mode (mêmes règles que le formulaire)
function addressProblems(address, mode) {
  const p = [];
  if (address.fullName.length < 2) p.push('Indiquez le nom de la personne qui reçoit la commande.');
  if (address.phone.replace(/\D/g, '').length < 8) p.push('Indiquez un numéro de téléphone valide.');
  if (address.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email)) p.push("L'adresse e-mail n'est pas valide.");
  if (mode === 'sine' || mode === 'express') {
    if (!address.city) p.push('Indiquez la ville de livraison.');
    if (!address.street && !address.district) p.push("Indiquez l'adresse ou le quartier de livraison.");
  }
  return p;
}

module.exports = {
  DELIVERY_MODES, WEIGHT_GRID, MAX_WEIGHT_KG, DEFAULT_ITEM_WEIGHT_KG,
  isAbidjan, unitPrice, deliveryFee, buildQuote, cleanAddress, addressProblems,
};
