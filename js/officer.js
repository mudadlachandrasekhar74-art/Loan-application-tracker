// ============================================================
//  LoanFlow — Bank Officer Dashboard Logic
// ============================================================
import { AppState, DOCUMENT_TYPES, OFFICERS } from './data.js';
import {
  formatINR, formatDate, statusClass, statusLabel,
  creditScoreClass, creditScoreLabel, daysBetween
} from './utils.js';

let currentOfficerView = 'queue';
let queueFilter = 'all';
let searchQuery  = '';
let selectedAppId = null;
let decisionType  = null;

export function initOfficer() {
  renderOfficerNav();
  showOfficerView('queue');
}

function renderOfficerNav() {
  const officer = OFFICERS[0];
  document.getElementById('officer-avatar-txt').textContent = officer.avatar;
  document.getElementById('officer-name-txt').textContent   = officer.name;
}

function showOfficerView(view) {
  currentOfficerView = view;
  document.querySelectorAll('.officer-view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.officer-sidebar .sidebar-item[data-oview]').forEach(item => {
    item.classList.toggle('active', item.dataset.oview === view);
  });
  const target = document.getElementById(`off-view-${view}`);
  if (target) target.classList.add('active');

  switch(view) {
    case 'queue':  renderQueue(); break;
    case 'detail': renderDetail(selectedAppId); break;
  }
}
window._showOfficerView = showOfficerView;

// ─── Stats Bar ───────────────────────────────────────────────
function renderStatsBar() {
  const all    = AppState.applications;
  const pending = all.filter(a => a.status === 'pending').length;
  const review  = all.filter(a => a.status === 'under-review').length;
  const today   = all.filter(a => a.updatedOn === new Date().toISOString().split('T')[0] && ['approved','rejected'].includes(a.status)).length;
  const escalated = all.filter(a => a.status === 'escalated').length;

  document.getElementById('stat-pending').textContent   = pending;
  document.getElementById('stat-review').textContent    = review;
  document.getElementById('stat-today').textContent     = today;
  document.getElementById('stat-escalated').textContent = escalated;
}

// ─── Application Queue ────────────────────────────────────────
function renderQueue() {
  renderStatsBar();

  let apps = AppState.applications;
  // Apply filter
  if (queueFilter !== 'all') apps = apps.filter(a => a.status === queueFilter);
  // Apply search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    apps = apps.filter(a => {
      const c = AppState.getCustomerById(a.customerId);
      return a.id.toLowerCase().includes(q) ||
             a.loanType.toLowerCase().includes(q) ||
             (c && c.name.toLowerCase().includes(q));
    });
  }

  document.getElementById('queue-count').textContent = `Showing ${apps.length} application${apps.length !== 1 ? 's' : ''}`;

  const tbody = document.getElementById('queue-tbody');
  if (!tbody) return;

  if (!apps.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-muted)"><i class="fas fa-inbox" style="font-size:32px;display:block;margin-bottom:10px"></i>No applications match your filter</td></tr>`;
    return;
  }

  tbody.innerHTML = apps.map(app => {
    const c = AppState.getCustomerById(app.customerId);
    const initials = c ? c.name.split(' ').map(n=>n[0]).join('') : '??';
    return `
      <tr class="app-row" onclick="window._openAppDetail('${app.id}')">
        <td>
          <div class="applicant-cell">
            <div class="applicant-avatar">${initials}</div>
            <div>
              <div class="applicant-name">${c ? c.name : 'Unknown'}</div>
              <div class="applicant-id">${app.id}</div>
            </div>
          </div>
        </td>
        <td>${app.loanType}</td>
        <td style="color:var(--blue);font-weight:700">${formatINR(app.amount)}</td>
        <td class="cibil-cell ${c ? 'score-'+creditScoreClass(c.cibil) : ''}">${c ? c.cibil : '—'}</td>
        <td><span class="badge ${statusClass(app.status)}">${statusLabel(app.status)}</span></td>
        <td>${formatDate(app.appliedOn)}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-sm btn-ghost" onclick="event.stopPropagation();window._openDecisionModal('${app.id}','approve')" title="Approve" ${['approved','rejected','disbursed'].includes(app.status)?'disabled':''}>
              <i class="fas fa-check" style="color:var(--emerald)"></i>
            </button>
            <button class="btn btn-sm btn-ghost" onclick="event.stopPropagation();window._openDecisionModal('${app.id}','reject')" title="Reject" ${['approved','rejected','disbursed'].includes(app.status)?'disabled':''}>
              <i class="fas fa-times" style="color:var(--rose)"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

window._setQueueFilter = function(filter, el) {
  queueFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  if (el) el.classList.add('active');
  renderQueue();
};

window._searchQueue = function(val) {
  searchQuery = val;
  renderQueue();
};

// ─── Application Detail ────────────────────────────────────────
window._openAppDetail = function(appId) {
  selectedAppId = appId;
  showOfficerView('detail');
};

function renderDetail(appId) {
  if (!appId) { showOfficerView('queue'); return; }
  const app = AppState.getApplicationById(appId);
  if (!app) { showOfficerView('queue'); return; }
  const customer = AppState.getCustomerById(app.customerId);
  const el = document.getElementById('off-view-detail');
  if (!el) return;

  const docs = app.documents;
  const docStatusCounts = DOCUMENT_TYPES.reduce((acc, d) => {
    acc[docs[d.id] || 'missing'] = (acc[docs[d.id] || 'missing'] || 0) + 1;
    return acc;
  }, {});

  el.innerHTML = `
    <button class="back-btn" onclick="window._showOfficerView('queue')">
      <i class="fas fa-arrow-left"></i> Back to Queue
    </button>

    <div class="page-header">
      <div style="display:flex;align-items:center;gap:14px">
        <div class="page-title" style="margin-bottom:0">Application #${app.id}</div>
        <span class="badge ${statusClass(app.status)}">${statusLabel(app.status)}</span>
      </div>
      <div class="page-subtitle">${app.loanType} · Applied on ${formatDate(app.appliedOn)} · ${daysBetween(app.appliedOn)} days in process</div>
    </div>

    <div class="detail-layout">
      <!-- Left Column -->
      <div>
        <!-- Applicant Profile -->
        <div class="glass-card applicant-profile-card" style="text-align:left;margin-bottom:20px">
          <div class="section-title"><i class="fas fa-user"></i> Applicant Profile</div>
          <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px">
            <div class="profile-avatar">${customer ? customer.name.split(' ').map(n=>n[0]).join('') : '?'}</div>
            <div>
              <div class="profile-name">${customer?.name || 'Unknown'}</div>
              <div class="profile-meta">${customer?.email || ''} · ${customer?.phone || ''}</div>
            </div>
          </div>
          <div class="profile-info-grid">
            <div class="profile-info-item"><div class="profile-info-label">Employer</div><div class="profile-info-value">${customer?.employer || '—'}</div></div>
            <div class="profile-info-item"><div class="profile-info-label">Monthly Income</div><div class="profile-info-value" style="color:var(--emerald)">${customer ? formatINR(customer.income) : '—'}</div></div>
            <div class="profile-info-item"><div class="profile-info-label">City</div><div class="profile-info-value">${customer?.city || '—'}</div></div>
            <div class="profile-info-item"><div class="profile-info-label">Customer ID</div><div class="profile-info-value" style="font-family:monospace">${app.customerId}</div></div>
          </div>
        </div>

        <!-- Loan Request -->
        <div class="glass-card loan-request-card" style="margin-bottom:20px">
          <div class="section-title"><i class="fas fa-file-invoice-dollar"></i> Loan Request</div>
          <div class="loan-request-grid">
            <div class="lr-item"><div class="lr-label">Loan Type</div><div class="lr-value">${app.loanType}</div></div>
            <div class="lr-item"><div class="lr-label">Amount Requested</div><div class="lr-value" style="color:var(--blue);font-size:18px">${formatINR(app.amount)}</div></div>
            <div class="lr-item"><div class="lr-label">Tenure</div><div class="lr-value">${app.tenure} Months</div></div>
            <div class="lr-item"><div class="lr-label">Interest Rate</div><div class="lr-value">${app.rate}% p.a.</div></div>
            <div class="lr-item" style="grid-column:1/-1"><div class="lr-label">Purpose</div><div class="lr-value">${app.purpose || '—'}</div></div>
          </div>
          ${app.comments ? `<div style="margin-top:14px;padding:12px;background:rgba(79,142,247,0.06);border:1px solid rgba(79,142,247,0.15);border-radius:var(--radius-md);font-size:13px;color:var(--text-secondary)">${app.comments}</div>` : ''}
        </div>

        <!-- Documents -->
        <div class="glass-card" style="padding:24px">
          <div class="section-title"><i class="fas fa-folder"></i> Document Status
            <span style="margin-left:auto;font-size:13px;font-weight:400;color:var(--text-secondary)">${docStatusCounts.uploaded||0} uploaded · ${docStatusCounts.pending||0} pending · ${docStatusCounts.missing||0} missing</span>
          </div>
          <div class="doc-list">
            ${DOCUMENT_TYPES.map(doc => {
              const status = docs[doc.id] || 'missing';
              const iconMap = { uploaded: 'fa-check', pending: 'fa-clock', missing: 'fa-times' };
              return `<div class="doc-item">
                <div class="doc-left">
                  <div class="doc-icon ${status}"><i class="fas ${iconMap[status]}"></i></div>
                  <div>
                    <div class="doc-name">${doc.label}${doc.required ? '<span>*</span>' : ''}</div>
                    <div class="doc-status-text ${status}">${status.charAt(0).toUpperCase()+status.slice(1)}</div>
                  </div>
                </div>
                <span class="badge ${status==='uploaded'?'badge-success':status==='pending'?'badge-warning':'badge-danger'}">${status}</span>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div>
        <!-- CIBIL Score Gauge -->
        <div class="glass-card cibil-gauge-card" style="margin-bottom:20px">
          <div class="section-title"><i class="fas fa-tachometer-alt"></i> CIBIL Score</div>
          ${renderCibilGauge(customer?.cibil || 0)}
          <div class="divider"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:13px">
            <div><div style="color:var(--text-muted)">Min Required</div><div style="font-weight:700">620</div></div>
            <div><div style="color:var(--text-muted)">Applicant Score</div><div style="font-weight:700;${customer&&customer.cibil>=620?'color:var(--emerald)':'color:var(--rose)'}">${customer?.cibil || '—'}</div></div>
          </div>
        </div>

        <!-- Eligibility Quick Check -->
        <div class="glass-card" style="padding:20px;margin-bottom:20px">
          <div class="section-title" style="margin-bottom:12px"><i class="fas fa-clipboard-check"></i> Eligibility Check</div>
          ${renderEligibility(app, customer)}
        </div>

        <!-- Action Panel -->
        <div class="glass-card action-panel">
          <div class="action-panel-title"><i class="fas fa-gavel"></i> Decision</div>
          ${['approved','rejected','disbursed'].includes(app.status) ? `
            <div style="text-align:center;padding:20px;color:var(--text-secondary);font-size:14px">
              <i class="fas fa-lock" style="font-size:24px;display:block;margin-bottom:8px;color:var(--text-muted)"></i>
              This application has been <strong style="color:var(--text-primary)">${statusLabel(app.status)}</strong>
              ${app.rejectionReason ? `<div style="margin-top:8px;font-size:12px;color:var(--rose)">${app.rejectionReason}</div>` : ''}
            </div>` : `
            <div class="action-buttons-panel">
              <button class="btn btn-success" onclick="window._openDecisionModal('${app.id}','approve')">
                <i class="fas fa-check-circle"></i> Approve Application
              </button>
              <button class="btn btn-danger" onclick="window._openDecisionModal('${app.id}','reject')">
                <i class="fas fa-times-circle"></i> Reject Application
              </button>
              <button class="btn btn-ghost" onclick="window._openDecisionModal('${app.id}','escalate')">
                <i class="fas fa-arrow-up"></i> Escalate to Manager
              </button>
            </div>`}
        </div>
      </div>
    </div>`;
}

function renderCibilGauge(score) {
  const pct = Math.max(0, Math.min(100, ((score - 300) / (900 - 300)) * 100));
  const angle = -180 + (pct / 100) * 180; // -180 to 0 degrees
  const cls = creditScoreClass(score);
  const colorMap = { excellent: '#10b981', good: '#4f8ef7', fair: '#f59e0b', poor: '#f43f5e', 'very-poor': '#dc2626' };
  const color = colorMap[cls] || '#4f8ef7';

  return `
    <div class="gauge-container">
      <svg class="gauge-svg" viewBox="0 0 200 110" xmlns="http://www.w3.org/2000/svg">
        <!-- Background arc -->
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="16" stroke-linecap="round"/>
        <!-- Colored arc segments -->
        <path d="M 20 100 A 80 80 0 0 1 60 28" fill="none" stroke="#dc2626" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
        <path d="M 60 28 A 80 80 0 0 1 100 20" fill="none" stroke="#f43f5e" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
        <path d="M 100 20 A 80 80 0 0 1 140 28" fill="none" stroke="#f59e0b" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
        <path d="M 140 28 A 80 80 0 0 1 168 60" fill="none" stroke="#4f8ef7" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
        <path d="M 168 60 A 80 80 0 0 1 180 100" fill="none" stroke="#10b981" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
        <!-- Needle -->
        <g transform="translate(100, 100)">
          <line x1="0" y1="0" x2="0" y2="-65"
            stroke="${color}" stroke-width="3" stroke-linecap="round"
            transform="rotate(${angle})"/>
          <circle cx="0" cy="0" r="6" fill="${color}"/>
        </g>
        <!-- Labels -->
        <text x="12" y="110" font-size="9" fill="#4a5a7a">300</text>
        <text x="170" y="110" font-size="9" fill="#4a5a7a">900</text>
      </svg>
      <div class="gauge-value" style="color:${color}">${score || '—'}</div>
    </div>
    <div class="gauge-label score-${cls}">${creditScoreLabel(score)}</div>
    <div class="gauge-sub">CIBIL Score Range: 300 – 900</div>`;
}

function renderEligibility(app, customer) {
  if (!customer) return '<div style="color:var(--text-muted)">No customer data</div>';
  const checks = [
    { label: 'CIBIL ≥ 620',     pass: customer.cibil >= 620 },
    { label: 'Income ≥ ₹25,000', pass: customer.income >= 25000 },
    { label: 'All required docs', pass: ['aadhaar','pan','itr','bank_stmt'].every(k => app.documents[k] === 'uploaded') },
    { label: 'Loan-to-Income ≤ 50×', pass: app.amount <= customer.income * 50 },
  ];
  return `<div style="display:flex;flex-direction:column;gap:8px">
    ${checks.map(c => `
      <div style="display:flex;align-items:center;gap:8px;font-size:13px">
        <i class="fas ${c.pass ? 'fa-check-circle' : 'fa-times-circle'}" style="color:${c.pass ? 'var(--emerald)' : 'var(--rose)'}"></i>
        <span style="color:${c.pass ? 'var(--text-secondary)' : 'var(--rose)'}">${c.label}</span>
      </div>`).join('')}
  </div>`;
}

// ─── Decision Modal ────────────────────────────────────────────
window._openDecisionModal = function(appId, type) {
  selectedAppId = appId;
  decisionType  = type;
  const app = AppState.getApplicationById(appId);
  const customer = AppState.getCustomerById(app?.customerId);
  const modal = document.getElementById('decision-modal');
  if (!modal) return;

  const isApprove = type === 'approve';
  const isEscalate = type === 'escalate';
  const title = isApprove ? 'Approve Application' : (isEscalate ? 'Escalate to Manager' : 'Reject Application');
  const color  = isApprove ? 'var(--emerald)' : (isEscalate ? 'var(--blue)' : 'var(--rose)');
  const icon   = isApprove ? 'fa-check-circle' : (isEscalate ? 'fa-arrow-up' : 'fa-times-circle');

  const REJECT_REASONS = [
    'Low CIBIL Score', 'Insufficient Income', 'Missing Documents',
    'High Debt-to-Income', 'Unstable Employment', 'Other',
  ];
  const APPROVE_REASONS = [
    'Strong CIBIL Profile', 'Stable Income Verified', 'All Documents Complete',
    'Good Repayment History', 'Meets all Criteria',
  ];
  const reasons = isApprove ? APPROVE_REASONS : REJECT_REASONS;

  document.getElementById('decision-modal-title').innerHTML = `<i class="fas ${icon}" style="color:${color}"></i> ${title}`;
  document.getElementById('decision-modal-body').innerHTML = `
    <div style="margin-bottom:16px;padding:14px;background:rgba(255,255,255,0.03);border-radius:var(--radius-md)">
      <div style="font-size:13px;color:var(--text-muted)">Application</div>
      <div style="font-size:15px;font-weight:600">${app?.loanType} · ${formatINR(app?.amount||0)}</div>
      <div style="font-size:13px;color:var(--text-secondary);margin-top:2px">${customer?.name || ''}</div>
    </div>

    ${!isEscalate ? `
    <div style="font-size:14px;font-weight:500;margin-bottom:10px;color:var(--text-secondary)">
      ${isApprove ? 'Select approval reason:' : 'Select rejection reason:'}
    </div>
    <div class="decision-reason-grid" id="reason-grid">
      ${reasons.map(r => `
        <div class="reason-option ${isApprove?'approve-reason':''}" onclick="window._selectReason(this,'${r}')" data-reason="${r}">${r}</div>
      `).join('')}
    </div>` : ''}

    <div class="form-group" style="margin-top:16px">
      <label class="form-label">Officer Comments${isEscalate?'':' (Optional)'}</label>
      <textarea class="form-control" id="decision-comment" rows="3"
        placeholder="${isEscalate?'Explain why this needs escalation...':'Add any notes for the applicant...'}">${app?.comments||''}</textarea>
    </div>`;

  document.getElementById('decision-confirm-btn').textContent = isApprove ? 'Confirm Approval' : (isEscalate ? 'Escalate' : 'Confirm Rejection');
  document.getElementById('decision-confirm-btn').className = `btn ${isApprove ? 'btn-success' : (isEscalate ? 'btn-primary' : 'btn-danger')}`;

  modal.classList.add('open');
};

window._selectReason = function(el, reason) {
  document.querySelectorAll('.reason-option').forEach(r => r.classList.remove('selected'));
  el.classList.add('selected');
  el.dataset.selected = 'true';
};

window._closeDecisionModal = function() {
  const modal = document.getElementById('decision-modal');
  if (modal) modal.classList.remove('open');
};

window._confirmDecision = function() {
  const comment = document.getElementById('decision-comment')?.value;
  const selectedReason = document.querySelector('.reason-option.selected');
  const reason = selectedReason?.dataset.reason || '';

  if (!selectedAppId) return;

  const statusMap = { approve: 'approved', reject: 'rejected', escalate: 'escalated' };
  const newStatus = statusMap[decisionType];

  AppState.updateApplication(selectedAppId, {
    status: newStatus,
    comments: comment,
    officerId: 'OFF001',
    rejectionReason: decisionType === 'reject' ? reason : null,
  });

  window._closeDecisionModal();
  const msgMap = { approve: '✅ Application approved!', reject: '❌ Application rejected.', escalate: '⬆️ Escalated to branch manager.' };
  showToast(msgMap[decisionType] || 'Decision recorded.', decisionType === 'approve' ? 'success' : (decisionType === 'reject' ? 'error' : 'info'));

  // Refresh current view
  if (currentOfficerView === 'detail') renderDetail(selectedAppId);
  else renderQueue();
};
