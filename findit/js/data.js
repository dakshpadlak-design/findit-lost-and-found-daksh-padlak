/* =====================================================
   data.js – Storage layer & seed data
   ===================================================== */

const DB_KEY    = 'findit_items';
const CLAIM_KEY = 'findit_claims';

/* ---- Category icon map ---- */
const CATEGORY_ICONS = {
  'Electronics':  'fa-solid fa-laptop',
  'Stationery':   'fa-solid fa-pen-ruler',
  'Accessories':  'fa-solid fa-glasses',
  'ID Cards':     'fa-solid fa-id-card',
  'Bottles':      'fa-solid fa-bottle-water',
  'Keys':         'fa-solid fa-key',
  'Other':        'fa-solid fa-box-open',
};

/* ---- Seed data ---- */
const SEED_ITEMS = [
  {
    id: 'seed_001',
    type: 'lost',
    name: 'Black Samsung Earbuds',
    category: 'Electronics',
    location: 'Library – 2nd Floor',
    date: '2025-07-10',
    description: 'Galaxy Buds in a black charging case with a small scratch on the lid. Left them on a study table.',
    photo: null,
    status: 'active',
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'seed_002',
    type: 'found',
    name: 'Blue Water Bottle',
    category: 'Bottles',
    location: 'Sports Ground',
    date: '2025-07-11',
    description: 'A blue Hydro Flask, 32 oz. Found near the basketball court after afternoon practice.',
    photo: null,
    status: 'active',
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'seed_003',
    type: 'found',
    name: 'Student ID Card',
    category: 'ID Cards',
    location: 'Cafeteria',
    date: '2025-07-12',
    description: 'Found a student ID card on a cafeteria table after lunch. Name on the card is partially visible.',
    photo: null,
    status: 'active',
    createdAt: Date.now() - 86400000 * 1.5,
  },
  {
    id: 'seed_004',
    type: 'lost',
    name: 'Set of Keys (3 keys)',
    category: 'Keys',
    location: 'Main Gate Area',
    date: '2025-07-12',
    description: 'A keychain with 3 keys and a small red heart charm. Very important — please contact if found!',
    photo: null,
    status: 'active',
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: 'seed_005',
    type: 'found',
    name: 'Prescription Glasses',
    category: 'Accessories',
    location: 'Science Lab B',
    date: '2025-07-13',
    description: 'Black-framed rectangular glasses found on the lab bench after the last session. No case.',
    photo: null,
    status: 'active',
    createdAt: Date.now() - 86400000 * 0.5,
  },
  {
    id: 'seed_006',
    type: 'lost',
    name: 'Geometry Box & Ruler Set',
    category: 'Stationery',
    location: 'Classroom 4B',
    date: '2025-07-09',
    description: 'A red Camlin geometry box. Has my name "Priya" written inside with blue ink.',
    photo: null,
    status: 'active',
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: 'seed_007',
    type: 'found',
    name: 'Maroon Hoodie',
    category: 'Accessories',
    location: 'Gym / Changing Room',
    date: '2025-07-08',
    description: 'A maroon zip-up hoodie, size M. Found hanging on a bench in the changing room for 2 days.',
    photo: null,
    status: 'returned',
    returnedAt: Date.now() - 86400000 * 0.3,
    createdAt: Date.now() - 86400000 * 5,
  },
];

/* ===================================================
   Storage helpers
   =================================================== */

function loadItems() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveItems(items) {
  localStorage.setItem(DB_KEY, JSON.stringify(items));
}

function loadClaims() {
  try {
    const raw = localStorage.getItem(CLAIM_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveClaims(claims) {
  localStorage.setItem(CLAIM_KEY, JSON.stringify(claims));
}

/* ===================================================
   Data API
   =================================================== */

function initData() {
  const existing = loadItems();
  if (!existing) {
    saveItems(SEED_ITEMS);
  }
}

function getAllItems() {
  return loadItems() || [];
}

function getActiveItems() {
  return getAllItems().filter(i => i.status === 'active');
}

function getReturnedItems() {
  return getAllItems().filter(i => i.status === 'returned');
}

function getItemById(id) {
  return getAllItems().find(i => i.id === id) || null;
}

function addItem(item) {
  const items = getAllItems();
  items.unshift(item);
  saveItems(items);
}

function markReturned(id) {
  const items = getAllItems();
  const idx = items.findIndex(i => i.id === id);
  if (idx === -1) return false;
  items[idx].status = 'returned';
  items[idx].returnedAt = Date.now();
  saveItems(items);
  return true;
}

function deleteItem(id) {
  const items = getAllItems().filter(i => i.id !== id);
  saveItems(items);
}

/* ===================================================
   Claims API
   =================================================== */

function getClaimsForItem(itemId) {
  const claims = loadClaims();
  return claims[itemId] || [];
}

function addClaim(itemId, claim) {
  const claims = loadClaims();
  if (!claims[itemId]) claims[itemId] = [];
  claims[itemId].push(claim);
  saveClaims(claims);
}

/* ===================================================
   Utility
   =================================================== */

function generateId() {
  return 'item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hrs  = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1)  return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hrs  < 24) return `${hrs}h ago`;
  if (days < 7)  return `${days}d ago`;
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || CATEGORY_ICONS['Other'];
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
