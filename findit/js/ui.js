/* =====================================================
   ui.js – Reusable UI components
   ===================================================== */

/* ===================================================
   TOAST
   =================================================== */

function showToast(type, title, message, duration = 4000) {
  const container = document.getElementById('toastContainer');
  const icons = {
    success: 'fa-solid fa-circle-check',
    error:   'fa-solid fa-circle-xmark',
    info:    'fa-solid fa-circle-info',
    warning: 'fa-solid fa-triangle-exclamation',
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon"><i class="${icons[type] || icons.info}"></i></div>
    <div class="toast-content">
      <div class="toast-title">${escapeHtml(title)}</div>
      ${message ? `<div class="toast-msg">${escapeHtml(message)}</div>` : ''}
    </div>
    <button class="toast-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
  `;

  const closeBtn = toast.querySelector('.toast-close');
  const dismiss = () => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 260);
  };
  closeBtn.addEventListener('click', dismiss);
  setTimeout(dismiss, duration);

  container.appendChild(toast);
}

/* ===================================================
   MODAL
   =================================================== */

function openModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

// Close on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(o => {
      o.classList.remove('open');
      document.body.style.overflow = '';
    });
  }
});

/* ===================================================
   ITEM CARD BUILDER
   =================================================== */

function buildItemCard(item, options = {}) {
  const { showClaimBtn = false, showReturnBtn = false, isReturned = false } = options;

  const claims    = getClaimsForItem(item.id);
  const claimCount = claims.length;
  const icon      = getCategoryIcon(item.category);
  const dateStr   = formatDate(item.date);
  const ago       = timeAgo(item.createdAt);

  /* Thumbnail */
  let thumbHtml;
  if (item.photo) {
    thumbHtml = `<img src="${item.photo}" alt="${escapeHtml(item.name)}" loading="lazy">`;
  } else {
    thumbHtml = `<div class="card-img-placeholder"><i class="${icon}"></i></div>`;
  }

  /* Action buttons */
  let actionsHtml = '';

  if (isReturned) {
    actionsHtml = `
      <span class="returned-badge">
        <i class="fa-solid fa-check-circle"></i> Returned
      </span>
    `;
  } else {
    if (item.type === 'found' && showClaimBtn) {
      actionsHtml += `
        <button class="btn btn-primary btn-sm" onclick="openClaimModal('${item.id}')">
          <i class="fa-solid fa-hand-pointer"></i> This is Mine
        </button>
      `;
    }

    if (showReturnBtn) {
      actionsHtml += `
        <button class="btn btn-success btn-sm" onclick="confirmReturn('${item.id}')">
          <i class="fa-solid fa-rotate-left"></i> Mark Returned
        </button>
      `;
    }

    if (claimCount > 0) {
      actionsHtml += `
        <button class="btn btn-ghost btn-sm" onclick="openClaimsView('${item.id}')">
          <i class="fa-solid fa-user-group"></i>
          <span class="claim-chip">${claimCount} claim${claimCount > 1 ? 's' : ''}</span>
        </button>
      `;
    }

    if (!actionsHtml) {
      actionsHtml = `<span class="btn btn-ghost btn-sm" style="pointer-events:none;opacity:.5">
        <i class="fa-regular fa-clock"></i> Active
      </span>`;
    }
  }

  const ribbonClass = isReturned ? 'returned' : item.type;
  const ribbonText  = isReturned ? 'Returned' : (item.type === 'lost' ? 'Lost' : 'Found');

  return `
    <div class="item-card${isReturned ? ' returned-card' : ''}" data-id="${item.id}">
      <span class="card-ribbon ${ribbonClass}">${ribbonText}</span>
      <div class="card-img-wrap">${thumbHtml}</div>
      <div class="card-body">
        <div class="card-header-row">
          <h3 class="card-title">${escapeHtml(item.name)}</h3>
          <span class="category-badge">${escapeHtml(item.category)}</span>
        </div>
        <div class="card-meta">
          <span class="card-meta-item">
            <i class="fa-solid fa-location-dot"></i>
            ${escapeHtml(item.location)}
          </span>
          <span class="card-meta-item">
            <i class="fa-regular fa-calendar"></i>
            ${dateStr}
          </span>
          <span class="card-meta-item">
            <i class="fa-regular fa-clock"></i>
            ${ago}
          </span>
        </div>
        <p class="card-desc">${escapeHtml(item.description)}</p>
      </div>
      <div class="card-footer">${actionsHtml}</div>
    </div>
  `;
}

/* ===================================================
   EMPTY STATE BUILDER
   =================================================== */

function buildEmptyState(icon, title, body, btnLabel, btnAction) {
  return `
    <div class="empty-state">
      <div class="empty-state-icon"><i class="${icon}"></i></div>
      <h3>${title}</h3>
      <p>${body}</p>
      ${btnLabel ? `<button class="btn btn-primary" onclick="${btnAction}">${btnLabel}</button>` : ''}
    </div>
  `;
}

/* ===================================================
   FORM VALIDATION HELPERS
   =================================================== */

function showFieldError(fieldId, msg) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.classList.add('error');
  const errEl = field.parentElement.querySelector('.error-msg');
  if (errEl) { errEl.textContent = msg; errEl.classList.add('visible'); }
}

function clearFieldError(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.classList.remove('error');
  const errEl = field.parentElement.querySelector('.error-msg');
  if (errEl) { errEl.classList.remove('visible'); }
}

function clearAllErrors(formId) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  form.querySelectorAll('.error-msg').forEach(el => el.classList.remove('visible'));
}
