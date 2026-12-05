/* =====================================================
   app.js – Navigation, pages, and feature logic
   ===================================================== */

/* ===================================================
   NAVIGATION
   =================================================== */

function navigateTo(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  // Show target page
  const page = document.getElementById('page-' + pageId);
  if (page) page.classList.add('active');

  // Highlight nav link
  document.querySelectorAll(`[data-page="${pageId}"]`).forEach(el => el.classList.add('active'));

  // Close mobile drawer
  document.getElementById('mobileDrawer').classList.remove('open');

  // Scroll top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Render page-specific content
  if (pageId === 'home')     renderHome();
  if (pageId === 'browse')   renderBrowse();
  if (pageId === 'returned') renderReturned();
}

// Mobile nav toggle
document.getElementById('navToggle').addEventListener('click', () => {
  document.getElementById('mobileDrawer').classList.toggle('open');
});

/* ===================================================
   HOME PAGE
   =================================================== */

function renderHome() {
  updateStats();
  renderRecentItems();
}

function updateStats() {
  const items    = getAllItems();
  const active   = items.filter(i => i.status === 'active');
  const returned = items.filter(i => i.status === 'returned');
  const claims   = loadClaims();
  let totalClaims = 0;
  Object.values(claims).forEach(c => { totalClaims += c.length; });

  animateCount('statLost',     active.filter(i => i.type === 'lost').length);
  animateCount('statFound',    active.filter(i => i.type === 'found').length);
  animateCount('statClaimed',  totalClaims);
  animateCount('statReturned', returned.length);
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  const start    = 0;
  const duration = 600;
  const step     = Math.ceil((target - start) / (duration / 16));
  let   current  = start;
  const timer    = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = current;
  }, 16);
}

function renderRecentItems() {
  const container = document.getElementById('recentItemsGrid');
  if (!container) return;
  const items = getActiveItems().slice(0, 3);
  if (items.length === 0) {
    container.innerHTML = buildEmptyState(
      'fa-solid fa-box-open',
      'No items yet',
      'Be the first to report a lost or found item.',
      '<i class="fa-solid fa-plus"></i> Report Item',
      "navigateTo('report')"
    );
    return;
  }
  container.innerHTML = items.map(item => buildItemCard(item, {
    showClaimBtn:  item.type === 'found',
    showReturnBtn: item.type === 'found',
  })).join('');
}

/* ===================================================
   REPORT ITEM PAGE
   =================================================== */

let selectedType  = 'lost';
let photoDataUrl  = null;

function initReportForm() {
  // Type buttons
  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedType = btn.dataset.type;
      document.querySelectorAll('.type-btn').forEach(b => {
        b.classList.remove('active-lost', 'active-found');
      });
      btn.classList.add(selectedType === 'lost' ? 'active-lost' : 'active-found');
    });
  });
  // Default selection
  document.querySelector('[data-type="lost"]').classList.add('active-lost');

  // Photo upload
  const fileInput  = document.getElementById('photoInput');
  const uploadArea = document.getElementById('uploadArea');

  uploadArea.addEventListener('dragover', e => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
  });
  uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
  uploadArea.addEventListener('drop', e => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    if (e.dataTransfer.files[0]) handlePhotoFile(e.dataTransfer.files[0]);
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) handlePhotoFile(fileInput.files[0]);
  });

  // Form submit
  document.getElementById('reportForm').addEventListener('submit', handleReportSubmit);

  // Real-time validation clear
  ['itemName','itemCategory','itemLocation','itemDate','itemDescription'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => clearFieldError(id));
  });
}

function handlePhotoFile(file) {
  if (!file.type.startsWith('image/')) {
    showToast('error', 'Invalid file', 'Please upload an image file.');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showToast('error', 'File too large', 'Please use an image under 5 MB.');
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    photoDataUrl = e.target.result;
    renderPhotoPreview(photoDataUrl);
  };
  reader.readAsDataURL(file);
}

function renderPhotoPreview(src) {
  const uploadArea = document.getElementById('uploadArea');
  let wrap = uploadArea.querySelector('.preview-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'preview-wrap';
    uploadArea.appendChild(wrap);
  }
  wrap.innerHTML = `
    <img src="${src}" class="preview-img" alt="Preview">
    <button type="button" class="remove-preview" onclick="removePhoto()" aria-label="Remove photo">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;
  uploadArea.querySelector('.upload-icon').style.display    = 'none';
  uploadArea.querySelector('.upload-text').style.display    = 'none';
  uploadArea.querySelector('.upload-hint').style.display    = 'none';
}

function removePhoto() {
  photoDataUrl = null;
  document.getElementById('photoInput').value = '';
  const uploadArea = document.getElementById('uploadArea');
  const wrap = uploadArea.querySelector('.preview-wrap');
  if (wrap) wrap.remove();
  uploadArea.querySelector('.upload-icon').style.display    = '';
  uploadArea.querySelector('.upload-text').style.display    = '';
  uploadArea.querySelector('.upload-hint').style.display    = '';
}

function handleReportSubmit(e) {
  e.preventDefault();
  clearAllErrors('reportForm');

  const name     = document.getElementById('itemName').value.trim();
  const category = document.getElementById('itemCategory').value;
  const location = document.getElementById('itemLocation').value.trim();
  const date     = document.getElementById('itemDate').value;
  const desc     = document.getElementById('itemDescription').value.trim();

  let valid = true;

  if (!name) {
    showFieldError('itemName', 'Item name is required.');
    valid = false;
  }
  if (!category) {
    showFieldError('itemCategory', 'Please select a category.');
    valid = false;
  }
  if (!location) {
    showFieldError('itemLocation', 'Location is required.');
    valid = false;
  }
  if (!date) {
    showFieldError('itemDate', 'Date is required.');
    valid = false;
  }
  if (!desc) {
    showFieldError('itemDescription', 'Please add a short description.');
    valid = false;
  }

  if (!valid) {
    showToast('error', 'Fix the errors', 'Please fill in all required fields.');
    return;
  }

  const item = {
    id:          generateId(),
    type:        selectedType,
    name,
    category,
    location,
    date,
    description: desc,
    photo:       photoDataUrl,
    status:      'active',
    createdAt:   Date.now(),
  };

  addItem(item);

  // Reset form
  e.target.reset();
  removePhoto();
  selectedType = 'lost';
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active-lost', 'active-found'));
  document.querySelector('[data-type="lost"]').classList.add('active-lost');

  showToast('success', 'Item reported!', `"${name}" has been posted to the board.`);
  navigateTo('browse');
}

/* ===================================================
   BROWSE PAGE
   =================================================== */

let browseTypeFilter     = 'all';
let browseCategoryFilter = 'all';
let browseSearchQuery    = '';

function renderBrowse() {
  const items = getActiveItems();
  applyBrowseFilters(items);
}

function applyBrowseFilters(items) {
  let filtered = items;

  if (browseTypeFilter !== 'all') {
    filtered = filtered.filter(i => i.type === browseTypeFilter);
  }

  if (browseCategoryFilter !== 'all') {
    filtered = filtered.filter(i => i.category === browseCategoryFilter);
  }

  if (browseSearchQuery) {
    const q = browseSearchQuery.toLowerCase();
    filtered = filtered.filter(i =>
      i.name.toLowerCase().includes(q) ||
      i.location.toLowerCase().includes(q) ||
      i.description.toLowerCase().includes(q) ||
      i.category.toLowerCase().includes(q)
    );
  }

  renderBrowseGrid(filtered);

  const info = document.getElementById('resultsInfo');
  if (info) {
    info.innerHTML = `Showing <strong>${filtered.length}</strong> of <strong>${items.length}</strong> active item${items.length !== 1 ? 's' : ''}`;
  }
}

function renderBrowseGrid(items) {
  const grid = document.getElementById('browseGrid');
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = buildEmptyState(
      'fa-solid fa-magnifying-glass',
      'No items found',
      'Try adjusting your filters or search term.',
      null, null
    );
    return;
  }

  grid.innerHTML = items.map(item => buildItemCard(item, {
    showClaimBtn:  item.type === 'found',
    showReturnBtn: true,
  })).join('');
}

function initBrowseControls() {
  // Type filter buttons
  document.querySelectorAll('.type-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.type-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      browseTypeFilter = btn.dataset.type;
      renderBrowse();
    });
  });

  // Category filter
  const catSelect = document.getElementById('categoryFilter');
  if (catSelect) {
    catSelect.addEventListener('change', () => {
      browseCategoryFilter = catSelect.value;
      renderBrowse();
    });
  }

  // Search
  const searchInput = document.getElementById('browseSearch');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      browseSearchQuery = searchInput.value.trim();
      renderBrowse();
    });
  }
}

/* ===================================================
   CLAIM MODAL
   =================================================== */

let currentClaimItemId = null;

function openClaimModal(itemId) {
  const item = getItemById(itemId);
  if (!item) return;
  currentClaimItemId = itemId;

  // Populate item preview
  const preview = document.getElementById('claimItemPreview');
  if (preview) {
    const thumbHtml = item.photo
      ? `<img class="modal-item-thumb" src="${item.photo}" alt="${escapeHtml(item.name)}">`
      : `<div class="modal-item-thumb-placeholder"><i class="${getCategoryIcon(item.category)}"></i></div>`;

    preview.innerHTML = `
      ${thumbHtml}
      <div class="modal-item-info">
        <div class="item-name">${escapeHtml(item.name)}</div>
        <div class="item-meta">
          <span><i class="fa-solid fa-location-dot"></i> ${escapeHtml(item.location)}</span>
          <span><i class="fa-regular fa-calendar"></i> ${formatDate(item.date)}</span>
        </div>
      </div>
    `;
  }

  // Clear form
  document.getElementById('claimForm').reset();
  clearAllErrors('claimForm');

  openModal('claimModal');
}

function initClaimForm() {
  document.getElementById('claimForm').addEventListener('submit', handleClaimSubmit);

  ['claimerName','claimerReason','claimerContact'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => clearFieldError(id));
  });
}

function handleClaimSubmit(e) {
  e.preventDefault();
  clearAllErrors('claimForm');

  const name    = document.getElementById('claimerName').value.trim();
  const reason  = document.getElementById('claimerReason').value.trim();
  const contact = document.getElementById('claimerContact').value.trim();

  let valid = true;

  if (!name) {
    showFieldError('claimerName', 'Your name is required.');
    valid = false;
  }
  if (reason.length < 20) {
    showFieldError('claimerReason', 'Please describe in at least 20 characters why this item is yours.');
    valid = false;
  }
  if (!contact) {
    showFieldError('claimerContact', 'Please provide a way to reach you.');
    valid = false;
  }

  if (!valid) return;

  const claim = {
    id:        generateId(),
    name,
    reason,
    contact,
    submittedAt: Date.now(),
  };

  addClaim(currentClaimItemId, claim);
  closeModal('claimModal');
  showToast('success', 'Claim submitted!', 'The finder will review your claim privately. Keep an eye on your contact.');

  // Refresh current view
  renderBrowse();
}

/* ===================================================
   CLAIMS VIEW MODAL
   =================================================== */

function openClaimsView(itemId) {
  const item   = getItemById(itemId);
  const claims = getClaimsForItem(itemId);
  if (!item) return;

  document.getElementById('claimsViewTitle').textContent =
    `Claims for "${item.name}"`;
  document.getElementById('claimsViewSubtitle').textContent =
    `${claims.length} claim${claims.length !== 1 ? 's' : ''} submitted`;

  const list = document.getElementById('claimsList');
  if (claims.length === 0) {
    list.innerHTML = `<p style="color:var(--text-muted);font-size:.88rem;text-align:center;padding:16px 0">No claims yet.</p>`;
  } else {
    list.innerHTML = claims.map(c => `
      <div class="claim-item">
        <div class="claim-item-header">
          <span class="claim-name"><i class="fa-solid fa-user" style="color:var(--primary-light);margin-right:5px"></i>${escapeHtml(c.name)}</span>
          <span class="claim-date">${timeAgo(c.submittedAt)}</span>
        </div>
        <p class="claim-reason">${escapeHtml(c.reason)}</p>
        <div class="contact-reveal">
          <div class="contact-row">
            <i class="fa-solid fa-lock"></i>
            <span style="font-weight:600;color:var(--primary);font-size:.8rem;">Private contact</span>
          </div>
          <div class="contact-row" style="margin-top:4px;">
            <i class="fa-solid fa-envelope"></i>
            <span>${escapeHtml(c.contact)}</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  openModal('claimsViewModal');
}

/* ===================================================
   MARK AS RETURNED
   =================================================== */

function confirmReturn(itemId) {
  const item = getItemById(itemId);
  if (!item) return;

  document.getElementById('returnItemName').textContent = item.name;
  document.getElementById('confirmReturnBtn').onclick = () => {
    markReturned(itemId);
    closeModal('returnModal');
    showToast('success', 'Marked as returned!', `"${item.name}" has been moved to Returned Items.`);
    renderBrowse();
    renderHome();
  };

  openModal('returnModal');
}

/* ===================================================
   RETURNED PAGE
   =================================================== */

function renderReturned() {
  const grid  = document.getElementById('returnedGrid');
  const items = getReturnedItems();

  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = buildEmptyState(
      'fa-solid fa-check-circle',
      'No returned items yet',
      'Items marked as returned will appear here as a record of successful reconnections.',
      null, null
    );
    return;
  }

  grid.innerHTML = items.map(item => buildItemCard(item, { isReturned: true })).join('');
  document.getElementById('returnedCount').textContent = items.length;
}

/* ===================================================
   BOOT
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Init data
  initData();

  // Init pages
  initReportForm();
  initBrowseControls();
  initClaimForm();

  // Set today as max date for the report form
  const dateInput = document.getElementById('itemDate');
  if (dateInput) dateInput.max = new Date().toISOString().split('T')[0];

  // Start on Home
  navigateTo('home');
});
